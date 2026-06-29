import { describe, it, expect, spyOn } from 'bun:test';
import { GeminiAgent } from './geminiService';

describe('GeminiAgent', () => {
  const agent = new GeminiAgent('test-api-key');

  describe('parseToolCalls', () => {
    it('should parse a valid tool call', () => {
      const text = '<tool_call>{"name": "test_tool", "args": {"arg1": "val1"}}</tool_call>';
      const tools = agent.parseToolCalls(text);
      expect(tools).toHaveLength(1);
      expect(tools[0].name).toBe('test_tool');
      expect(tools[0].args).toEqual({ arg1: 'val1' });
      expect(tools[0].status).toBe('pending');
      expect(tools[0].id).toBeDefined();
    });

    it('should handle malformed JSON in tool call', () => {
      const text = '<tool_call>{"name": "test_tool", "args": {"arg1": "val1"</tool_call>';
      const consoleSpy = spyOn(console, 'warn').mockImplementation(() => {});
      const tools = agent.parseToolCalls(text);
      expect(tools).toHaveLength(0);
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('should parse valid tool calls and skip malformed ones', () => {
      const text = `
<tool_call>{"name": "valid_tool", "args": {"foo": "bar"}}</tool_call>
<tool_call>{"name": "invalid_tool", "args": {incomplete json}</tool_call>
<tool_call>{"name": "another_valid", "args": {}}</tool_call>
      `;
      const consoleSpy = spyOn(console, 'warn').mockImplementation(() => {});
      const tools = agent.parseToolCalls(text);
      expect(tools).toHaveLength(2);
      expect(tools[0].name).toBe('valid_tool');
      expect(tools[1].name).toBe('another_valid');
      consoleSpy.mockRestore();
    });

    it('should return empty array if no tool calls are present', () => {
      const text = 'Just some regular text without any tool calls.';
      const tools = agent.parseToolCalls(text);
      expect(tools).toHaveLength(0);
    });
  });
});
