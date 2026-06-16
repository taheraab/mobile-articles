import type { NativeResponse_RichTextDocument } from '../schema/cpl-bridge';

/**
 * Mock responses served when running on the `web` platform (no native host).
 * Each factory returns a value that is validated against the real response
 * schema before use, so mocks can't silently drift from the protocol.
 */

const MOCK_ARTICLE_DOCUMENT = `Mock Article — Acute Pericarditis

This is mock content served because the app is running on the "web" platform
(no native host). On iOS/Android the native app answers WebRequest_RichTextDocument
with the real document.

Overview
Acute pericarditis is inflammation of the pericardium, typically presenting with
sharp, pleuritic chest pain that improves on leaning forward.

Diagnostics
- ECG: diffuse ST-segment elevation and PR-segment depression.
- Echocardiography to assess for pericardial effusion.

Management
NSAIDs plus colchicine are first-line for idiopathic/viral pericarditis.`;

export function mockRichTextDocument(): NativeResponse_RichTextDocument {
  return {
    _type: 'nativeResponse_RichTextDocument',
    document: MOCK_ARTICLE_DOCUMENT,
  };
}
