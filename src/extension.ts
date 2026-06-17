import * as vscode from 'vscode';
import { SYMBOLS, CONVERT_REGEX, toSuperscript, toSubscript } from './symbols';

const TRIGGER_REGEX = /\\([_^]?[A-Za-z0-9]*)$/;
// Matches a `\^{...}` or `\_{...}` group at the end of a string. Used to detect
// the group that the user just closed by typing `}`.
const GROUP_AT_END = /\\([_^])\{([^{}\n]*)\}$/;
// Matches any super/subscript group or `\name` for hover-preview purposes.
const HOVER_TOKEN = /\\\^\{[^{}\n]*\}|\\_\{[^{}\n]*\}|\\[_^]?[A-Za-z][A-Za-z0-9]*|\\[_^][0-9+\-=()]/g;

function buildStaticItems(): vscode.CompletionItem[] {
  const items: vscode.CompletionItem[] = Object.entries(SYMBOLS).map(([name, symbol]) => {
    const item = new vscode.CompletionItem(`\\${name}`, vscode.CompletionItemKind.Text);
    item.detail = symbol;
    item.documentation = new vscode.MarkdownString(
      `Inserts **${symbol}** (U+${symbol.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')})`,
    );
    item.filterText = `\\${name}`;
    item.insertText = symbol;
    item.sortText = name;
    return item;
  });

  const supSnippet = new vscode.CompletionItem('\\^{…}', vscode.CompletionItemKind.Snippet);
  supSnippet.detail = 'superscript group';
  supSnippet.documentation = new vscode.MarkdownString(
    'Insert `\\^{abc}`. Auto-converts to ᵃᵇᶜ when you type `}`.',
  );
  supSnippet.filterText = '\\^{';
  supSnippet.insertText = new vscode.SnippetString('\\^{$1}');
  supSnippet.sortText = '~sup';

  const subSnippet = new vscode.CompletionItem('\\_{…}', vscode.CompletionItemKind.Snippet);
  subSnippet.detail = 'subscript group';
  subSnippet.documentation = new vscode.MarkdownString(
    'Insert `\\_{abc}`. Auto-converts to ₐᵦc when you type `}`.',
  );
  subSnippet.filterText = '\\_{';
  subSnippet.insertText = new vscode.SnippetString('\\_{$1}');
  subSnippet.sortText = '~sub';

  items.push(supSnippet, subSnippet);
  return items;
}

function makeCompletionProvider(): vscode.CompletionItemProvider {
  const items = buildStaticItems();

  return {
    provideCompletionItems(document, position) {
      const linePrefix = document.lineAt(position).text.slice(0, position.character);

      // Inside an open `\^{` or `\_{` group: surface a single preview item
      // showing what the current contents render to. Accepting it converts the
      // whole `\^{contents` prefix (the user can keep typing or close with `}`).
      const openGroup = linePrefix.match(/\\([_^])\{([^{}\n]*)$/);
      if (openGroup) {
        const kind = openGroup[1];
        const contents = openGroup[2];
        const rendered = kind === '^' ? toSuperscript(contents) : toSubscript(contents);
        if (contents.length === 0 || rendered === contents) {
          return undefined;
        }
        const start = position.translate(0, -openGroup[0].length);
        const item = new vscode.CompletionItem(rendered, vscode.CompletionItemKind.Text);
        item.detail = kind === '^' ? 'superscript preview' : 'subscript preview';
        item.documentation = new vscode.MarkdownString(`Replaces \`${openGroup[0]}\` with **${rendered}**.`);
        item.filterText = openGroup[0];
        item.insertText = rendered;
        item.sortText = '0';
        item.range = new vscode.Range(start, position);
        return [item];
      }

      const match = linePrefix.match(TRIGGER_REGEX);
      if (!match) {
        return undefined;
      }
      const start = position.translate(0, -match[0].length);
      const range = new vscode.Range(start, position);
      return items.map(item => {
        const cloned = new vscode.CompletionItem(item.label, item.kind);
        cloned.detail = item.detail;
        cloned.documentation = item.documentation;
        cloned.filterText = item.filterText;
        cloned.insertText = item.insertText;
        cloned.sortText = item.sortText;
        cloned.range = range;
        return cloned;
      });
    },
  };
}

function renderToken(token: string): string | undefined {
  // `\^{abc}` / `\_{abc}` first; then `\name`.
  const group = token.match(/^\\([_^])\{([^{}\n]*)\}$/);
  if (group) {
    const kind = group[1];
    return kind === '^' ? toSuperscript(group[2]) : toSubscript(group[2]);
  }
  const named = token.match(/^\\(.+)$/);
  if (named) {
    return SYMBOLS[named[1]];
  }
  return undefined;
}

function makeHoverProvider(): vscode.HoverProvider {
  return {
    provideHover(document, position) {
      const line = document.lineAt(position.line).text;
      HOVER_TOKEN.lastIndex = 0;
      let m: RegExpExecArray | null;
      while ((m = HOVER_TOKEN.exec(line)) !== null) {
        const tokenStart = m.index;
        const tokenEnd = m.index + m[0].length;
        if (position.character < tokenStart || position.character > tokenEnd) {
          continue;
        }
        const rendered = renderToken(m[0]);
        if (rendered === undefined || rendered === m[0]) {
          return undefined;
        }
        const range = new vscode.Range(position.line, tokenStart, position.line, tokenEnd);
        const md = new vscode.MarkdownString(`**${rendered}**  \n\`${m[0]}\` → \`${rendered}\``);
        return new vscode.Hover(md, range);
      }
      return undefined;
    },
  };
}

function convertText(text: string): { result: string; replacements: number } {
  let replacements = 0;
  const result = text.replace(CONVERT_REGEX, (whole, sup, sub, name) => {
    if (sup !== undefined) {
      replacements++;
      return toSuperscript(sup);
    }
    if (sub !== undefined) {
      replacements++;
      return toSubscript(sub);
    }
    const symbol = SYMBOLS[name];
    if (symbol !== undefined) {
      replacements++;
      return symbol;
    }
    return whole;
  });
  return { result, replacements };
}

async function convertCommand() {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    vscode.window.showInformationMessage('No active editor.');
    return;
  }

  const document = editor.document;
  const explicitRanges: vscode.Range[] = editor.selections
    .filter(sel => !sel.isEmpty)
    .map(sel => new vscode.Range(sel.start, sel.end));

  const targets = explicitRanges.length > 0
    ? explicitRanges
    : [new vscode.Range(document.positionAt(0), document.positionAt(document.getText().length))];

  let total = 0;
  await editor.edit(builder => {
    for (const range of targets) {
      const original = document.getText(range);
      const { result, replacements } = convertText(original);
      if (replacements > 0) {
        total += replacements;
        builder.replace(range, result);
      }
    }
  });

  vscode.window.setStatusBarMessage(
    `Unicode Comments: converted ${total} symbol${total === 1 ? '' : 's'}`,
    3000,
  );
}

// Auto-convert a `\^{...}` or `\_{...}` group the instant the user types its
// closing `}`. Has to run *after* the document update so the closing brace is
// already in the buffer when we look for the group.
function handleAutoConvert(event: vscode.TextDocumentChangeEvent) {
  if (event.contentChanges.length !== 1) {
    return;
  }
  const change = event.contentChanges[0];
  if (change.text !== '}') {
    return;
  }
  const editor = vscode.window.activeTextEditor;
  if (!editor || editor.document !== event.document) {
    return;
  }
  // `change.range.start` is the position where the `}` was inserted. After
  // applying the insertion the `}` occupies one column starting at that point.
  const closingStart = change.range.start;
  const lineText = event.document.lineAt(closingStart.line).text;
  const prefixIncludingBrace = lineText.slice(0, closingStart.character + 1);
  const m = prefixIncludingBrace.match(GROUP_AT_END);
  if (!m) {
    return;
  }
  const kind = m[1];
  const contents = m[2];
  const rendered = kind === '^' ? toSuperscript(contents) : toSubscript(contents);
  if (rendered === contents) {
    return; // nothing to convert (no characters had mappings)
  }
  const groupStartCol = closingStart.character + 1 - m[0].length;
  const range = new vscode.Range(
    closingStart.line, groupStartCol,
    closingStart.line, closingStart.character + 1,
  );
  void editor.edit(
    builder => builder.replace(range, rendered),
    { undoStopBefore: false, undoStopAfter: false },
  );
}

export function activate(context: vscode.ExtensionContext) {
  const selector: vscode.DocumentSelector = [
    { scheme: 'file' },
    { scheme: 'untitled' },
  ];

  const completionProvider = vscode.languages.registerCompletionItemProvider(
    selector, makeCompletionProvider(), '\\', '{',
  );
  const hoverProvider = vscode.languages.registerHoverProvider(selector, makeHoverProvider());
  const convert = vscode.commands.registerCommand('unicode-comments.convert', convertCommand);
  const autoConvert = vscode.workspace.onDidChangeTextDocument(handleAutoConvert);

  context.subscriptions.push(completionProvider, hoverProvider, convert, autoConvert);
}

export function deactivate() {}
