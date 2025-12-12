import React, { useRef, useEffect } from 'react';
import { Bold, Italic, Underline, List, ListOrdered, AlignLeft, AlignCenter, AlignRight, Type } from 'lucide-react';

const RichTextEditor = ({ value, onChange, disabled, isDarkMode, placeholder }) => {
  const editorRef = useRef(null);

  // Sync external value to editor content if they differ
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      // Only update if value is truthy to avoid clearing user input on initial render glitches if any
      // But we need to handle clearing too. 
      // A safe check is: if value is empty string and innerHTML is <br>, it's fine.
      // If value is different, update.
      if (value === '' && editorRef.current.innerHTML === '<br>') return;
      editorRef.current.innerHTML = value || '';
    }
  }, [value, disabled]);

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const executeCommand = (command, value = null) => {
    document.execCommand(command, false, value);
    handleInput();
    editorRef.current?.focus();
  };

  const toolbarClass = isDarkMode ? "bg-gray-700 border-gray-600" : "bg-gray-50 border-gray-200";
  const buttonClass = `p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors ${isDarkMode ? "text-gray-300 hover:text-white" : "text-gray-600 hover:text-black"}`;
  const editorClass = `rich-text-editor min-h-[200px] p-3 outline-none rounded-b-md overflow-y-auto ${isDarkMode ? "bg-gray-800 text-white" : "bg-white text-gray-800"}`;
  const placeholderClass = `absolute top-3 left-3 pointer-events-none text-sm ${isDarkMode ? "text-gray-500" : "text-gray-400"}`;

  if (disabled) {
      return (
          <div
            className={`rich-text-editor w-full rounded-md border px-3 py-2 text-sm min-h-[200px] max-h-[400px] overflow-y-auto ${isDarkMode ? "bg-gray-700 border-indigo-700 text-white" : "border-indigo-500 bg-gray-100"}`}
            dangerouslySetInnerHTML={{ __html: value }}
          />
      );
  }

  return (
    <div className={`w-full rounded-md border overflow-hidden relative flex flex-col ${isDarkMode ? "border-indigo-700" : "border-indigo-500"}`}>
      <div className={`flex flex-wrap gap-1 p-2 border-b ${toolbarClass}`}>
        <button type="button" onClick={() => executeCommand('bold')} className={buttonClass} title="Bold">
          <Bold size={16} />
        </button>
        <button type="button" onClick={() => executeCommand('italic')} className={buttonClass} title="Italic">
          <Italic size={16} />
        </button>
        <button type="button" onClick={() => executeCommand('underline')} className={buttonClass} title="Underline">
          <Underline size={16} />
        </button>
        <div className={`w-px h-6 mx-1 self-center ${isDarkMode ? "bg-gray-600" : "bg-gray-300"}`}></div>
        <button type="button" onClick={() => executeCommand('formatBlock', 'H2')} className={buttonClass} title="Heading Large">
          <Type size={16} />
        </button>
        <button type="button" onClick={() => executeCommand('formatBlock', 'P')} className={buttonClass} title="Paragraph">
          <span className="text-xs font-bold">P</span>
        </button>
        <div className={`w-px h-6 mx-1 self-center ${isDarkMode ? "bg-gray-600" : "bg-gray-300"}`}></div>
        <button type="button" onClick={() => executeCommand('justifyLeft')} className={buttonClass} title="Align Left">
          <AlignLeft size={16} />
        </button>
        <button type="button" onClick={() => executeCommand('justifyCenter')} className={buttonClass} title="Align Center">
          <AlignCenter size={16} />
        </button>
        <button type="button" onClick={() => executeCommand('justifyRight')} className={buttonClass} title="Align Right">
          <AlignRight size={16} />
        </button>
        <div className={`w-px h-6 mx-1 self-center ${isDarkMode ? "bg-gray-600" : "bg-gray-300"}`}></div>
        <button type="button" onClick={() => executeCommand('insertUnorderedList')} className={buttonClass} title="Bullet List">
          <List size={16} />
        </button>
        <button type="button" onClick={() => executeCommand('insertOrderedList')} className={buttonClass} title="Numbered List">
          <ListOrdered size={16} />
        </button>
      </div>
      <div className="relative flex-grow">
        {(!value || value === '<br>') && (
            <div className={placeholderClass}>{placeholder}</div>
        )}
        <div
            ref={editorRef}
            contentEditable={!disabled}
            onInput={handleInput}
            className={editorClass}
            style={{ minHeight: '200px', maxHeight: '400px' }}
        />
      </div>
    </div>
  );
};

export default RichTextEditor;
