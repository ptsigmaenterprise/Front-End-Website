import React from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "../../components/layout/Navbar.jsx";
import { getArticles } from "../../services/knowledgeBaseService.js";
import ArticleCard from "./ArticleCard.jsx";
import ArticleFilters from "./ArticleFilters.jsx";
import {
  DEFAULT_LAYOUT,
  getNavbarVariant,
} from "../../data/navbarVariants.jsx";
import { Sun, Moon } from "lucide-react";
import { useLogout } from "../../hooks/useLogout.js";

const adaptArticleData = (apiData) => {
  if (!apiData || !Array.isArray(apiData.data)) {
    return [];
  }
  return apiData.data.map((article) => ({
    id: article.id_kb,
    title: article.name_article_kb,
    category: article.category_kb,
    content: article.article_content,
    createdAt: article.created_at,
    status: "Publish", // Assuming all fetched articles are published
  }));
};

export default function Artikel() {
  const [articles, setArticles] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [sortFilter, setSortFilter] = React.useState("terbaru");
  const [categoryFilter, setCategoryFilter] = React.useState("");
  const [searchParams] = useSearchParams();
  const handleLogout = useLogout();
  const [isDarkMode, setIsDarkMode] = React.useState(() => {
    const savedMode = localStorage.getItem("isDarkMode");
    if (savedMode !== null) {
      return JSON.parse(savedMode);
    }
    return (
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    );
  });

  const toggleDarkMode = React.useCallback(() => {
    setIsDarkMode((prev) => !prev);
  }, []);

  const requestedLayout = searchParams.get("layout") || DEFAULT_LAYOUT;

  const { key: layoutKey, links, actions } = React.useMemo(
    () =>
      getNavbarVariant(requestedLayout, {
        onLogout: handleLogout,
        toggleDarkMode,
        isDarkMode,
      }),
    [requestedLayout, handleLogout, toggleDarkMode, isDarkMode]
  );

  const articlePath = React.useMemo(
    () => `/artikel?layout=${layoutKey}`,
    [layoutKey]
  );

  React.useEffect(() => {
    const fetchArticles = async () => {
      try {
        setLoading(true);
        const apiResponse = await getArticles();
        const adaptedData = adaptArticleData(apiResponse);
        setArticles(adaptedData);
      } catch (err) {
        setError(err.message || "Gagal memuat artikel.");
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
  }, []);

  React.useEffect(() => {
    localStorage.setItem("isDarkMode", JSON.stringify(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  const sortedAndFilteredArticles = React.useMemo(() => {
    let filteredArticles = [...articles];

    // Filter by search term
    if (searchTerm) {
      filteredArticles = filteredArticles.filter((article) =>
        article.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by category
    if (categoryFilter) {
      filteredArticles = filteredArticles.filter((article) =>
        article.category === categoryFilter
      );
    }

    // Sort
    if (sortFilter === "terbaru") {
      filteredArticles.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortFilter === "terlama") {
      filteredArticles.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    }

    return filteredArticles;
  }, [articles, searchTerm, categoryFilter, sortFilter]);

  const renderContent = () => {
    if (loading) {
      return <p className="text-center">Memuat artikel...</p>;
    }

    if (error) {
      return <p className="text-center text-red-500">{error}</p>;
    }

    if (sortedAndFilteredArticles.length === 0) {
      return (
        <p
          className={`text-center ${
            isDarkMode ? "text-gray-400" : "text-gray-500"
          }`}
        >
          Tidak ada artikel yang sesuai dengan filter.
        </p>
      );
    }

    return sortedAndFilteredArticles.map((article) => (
      <ArticleCard
        key={article.id}
        article={article}
        isDarkMode={isDarkMode}
        layout={layoutKey}
      />
    ));
  };

  return (
    <div
      className={`relative font-sans min-h-screen transition-colors duration-500 ${
        isDarkMode ? "bg-gray-950 text-gray-100" : "bg-gray-50 text-gray-900"
      }`}
    >
      {/* Background Layer */}
      <div
        className={`absolute inset-0 ${
          isDarkMode ? "opacity-20" : "opacity-100"
        }`}
        style={{
          backgroundImage: "url('/images/backgrounds/page-bg.png')",
          backgroundSize: "cover",
          backgroundAttachment: "scroll",
        }}
      >
        <div
          className="absolute bottom-0 left-0 w-full h-1/3"
          style={{
            background: isDarkMode
              ? "linear-gradient(to top, rgba(30, 27, 75, 0.9), transparent)"
              : "linear-gradient(to top, rgba(79, 70, 229, 1), transparent)",
          }}
        ></div>
      </div>

      {/* Content Layer */}
      <div className="relative z-10">
        <Navbar
          links={links}
          activeLink={articlePath}
          actions={actions}
          isDarkMode={isDarkMode}
        />

        <main className="container mx-auto px-4 pt-6 pb-12">
          <div className="text-center mb-8">
            <h1
              className={`text-5xl font-bold ${
                isDarkMode ? "text-indigo-300" : "text-indigo-500"
              }`}
            >
              Artikel
            </h1>
          </div>
          <div className="max-w-5xl mx-auto">
            <ArticleFilters
              searchTerm={searchTerm}
              onSearchTermChange={(e) => setSearchTerm(e.target.value)}
              sortFilter={sortFilter}
              onSortChange={(e) => setSortFilter(e.target.value)}
              categoryFilter={categoryFilter}
              onCategoryChange={(e) => setCategoryFilter(e.target.value)}
              isDarkMode={isDarkMode}
            />
          </div>
        </main>

        <div className="container mx-auto px-4 pt-6">
          <div className="grid grid-cols-1 gap-8 pb-8">{renderContent()}</div>
        </div>
      </div>
    </div>
  );
}