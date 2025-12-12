import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';

const FaqItem = ({ faq, isDarkMode = false }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={`border-b border-indigo-500 py-4 ${isDarkMode ? "border-indigo-700" : ""}`}>
      <div
        className="flex justify-between items-center cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
      >
        <h3 className={`text-lg font-semibold ${isDarkMode ? "text-gray-200" : "text-gray-800"}`}>{faq.question}</h3>
        {isOpen ? (
          <Minus className={`h-6 w-6 ${isDarkMode ? "text-indigo-400" : "text-indigo-500"}`} />
        ) : (
          <Plus className={`h-6 w-6 ${isDarkMode ? "text-indigo-400" : "text-indigo-500"}`} />
        )}
      </div>
      {isOpen && (
        <div className={`mt-4 ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>
          <p>{faq.answer}</p>
        </div>
      )}
    </div>
  );
};

export default FaqItem;
