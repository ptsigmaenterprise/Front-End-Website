import React from "react";
import { Link } from "react-router-dom";

const ArticleCard = ({ article, isDarkMode = false, layout }) => {
  const containerClass = isDarkMode
    ? "bg-gray-900 border-indigo-500/70 text-gray-100"
    : "bg-white border-indigo-500 text-gray-900";
  const headerClass = isDarkMode ? "bg-indigo-600" : "bg-indigo-500";
  const categoryTextClass = isDarkMode ? "text-indigo-200" : "text-indigo-100";
  const descriptionClass = isDarkMode ? "text-gray-300" : "text-gray-600";
  const linkClass = isDarkMode
    ? "text-indigo-200 border-indigo-200 hover:bg-indigo-500 hover:text-white"
    : "text-indigo-600 border-indigo-600 hover:bg-indigo-600 hover:text-white";

  return (
    <div
      className={`${containerClass} rounded-xl border-2 shadow-lg overflow-hidden transition-colors duration-300`}
    >
      <div className={`${headerClass} px-4 py-2`}>
        <h3 className="text-lg font-bold text-white pr-4">{article.title}</h3>
        <hr
          className={`my-1 ${
            isDarkMode ? "border-indigo-400/70" : "border-indigo-300"
          }`}
        />
        <p className={`text-sm ${categoryTextClass}`}>{article.category}</p>
      </div>
      <div className="p-4">
        <p className={`${descriptionClass} text-sm mb-4 h-10 overflow-hidden`}>
          {article.content ? article.content.replace(/<[^>]+>/g, " ") : ""}
        </p>
        <div className="flex justify-end">
          <Link
            to={`/artikel/${article.id}?layout=${layout}`}
            className={`font-semibold text-sm border px-4 py-1 rounded-full transition-colors duration-300 ${linkClass}`}
          >
            Baca Selengkapnya
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ArticleCard;
