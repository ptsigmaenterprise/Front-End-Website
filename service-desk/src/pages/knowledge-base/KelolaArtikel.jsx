import React from "react";
import { PlusCircle } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import Navbar from "../../components/layout/Navbar.jsx";
import ArticleManagementTable from "../../components/tables/ArticleManagementTable.jsx";
import ArticleManagementFilters from "../../components/knowledge-base/ArticleManagementFilters.jsx";
import ArticleModal from "../../components/knowledge-base/ArticleModal.jsx";
import ResponsePopup from "../../components/ui/ResponsePopup.jsx";
import ConfirmDeletePopup from "../../components/ui/ConfirmDeletePopup.jsx";
import {
  getManageArticles,
  createArticle,
  updateArticle,
  getArticleById,
  deleteArticle,
} from "../../services/knowledgeBaseService.js";
import {
  DEFAULT_LAYOUT,
  getNavbarVariant,
} from "../../data/navbarVariants.jsx";
import { useLogout } from "../../hooks/useLogout.js";

const adaptArticleData = (apiArticle) => {
  if (!apiArticle) return null;
  const source =
    apiArticle?.data && !apiArticle.id_kb ? apiArticle.data : apiArticle;

  if (!source) return null;

  return {
    id: source.id_kb || source.id || source.knowledgeBaseId || "",
    title: source.name_article_kb || source.articleName || source.title || "",
    category: source.category_kb || source.category || "",
    createdAt: source.created_at || source.createdAt || null,
    status: source.article_status || source.status || "",
    author:
      source.author_name || source.user?.name || source.author || "Tidak diketahui",
    content:
      source.article_content || source.articleContent || source.content || "",
    attachmentName:
      source.attachment_kb ||
      source.attachmentUrl ||
      source.attachmentName ||
      "",
    revisionNote: source.revision_note || source.revisionNote || "",
  };
};

export default function KelolaArtikel() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [articles, setArticles] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState("");
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [modalMode, setModalMode] = React.useState("view");
  const [activeArticle, setActiveArticle] = React.useState(null);
  const [showPopup, setShowPopup] = React.useState(false);
  const [popupData, setPopupData] = React.useState({});
  const [isSaving, setIsSaving] = React.useState(false);
  const [isDetailLoading, setIsDetailLoading] = React.useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false);
  const [articleToDelete, setArticleToDelete] = React.useState(null);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [isDarkMode, setIsDarkMode] = React.useState(() => {
    const savedMode = localStorage.getItem("isDarkMode");
    if (savedMode !== null) {
      return JSON.parse(savedMode);
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const requestedLayout = searchParams.get("layout") || DEFAULT_LAYOUT;

  const handleLogout = useLogout();

  React.useEffect(() => {
    localStorage.setItem("isDarkMode", JSON.stringify(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleDarkMode = React.useCallback(() => {
    setIsDarkMode((prev) => !prev);
  }, []);

  React.useEffect(() => {
    const fetchArticles = async () => {
      try {
        setLoading(true);
        const response = await getManageArticles();
        const adaptedArticles = response.data.map(adaptArticleData);
        setArticles(adaptedArticles);
      } catch (err) {
        setError(err.message || "Gagal memuat artikel.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
  }, []);

  // Auto-open article detail from URL query parameter
  React.useEffect(() => {
    const articleIdParam = searchParams.get("articleId");
    if (articleIdParam && !isModalOpen && articles.length > 0) {
      const articleToOpen = articles.find(a => String(a.id) === String(articleIdParam));
      
      if (articleToOpen) {
        handleViewArticle(articleToOpen);
        // Clean up URL using setSearchParams to ensure React Router state updates
        setSearchParams(prev => {
          const newParams = new URLSearchParams(prev);
          newParams.delete("articleId");
          return newParams;
        }, { replace: true });
      }
    }
  }, [searchParams, articles, isModalOpen, setSearchParams]);

  const {
    key: layoutKey,
    links,
    actions,
  } = React.useMemo(
    () =>
      getNavbarVariant(requestedLayout, {
        onLogout: handleLogout,
        toggleDarkMode,
        isDarkMode,
      }),
    [requestedLayout, handleLogout, toggleDarkMode, isDarkMode]
  );

  const pagePath = React.useMemo(
    () => `/kelola-artikel?layout=${layoutKey}`,
    [layoutKey]
  );

  const categoryOptions = React.useMemo(() => {
    const uniqueCategories = Array.from(
      new Set(articles.map((article) => article.category))
    );
    return [
      { value: "", label: "Semua" },
      ...uniqueCategories.map((category) => ({
        value: category,
        label: category,
      })),
    ];
  }, [articles]);

  const filteredArticles = React.useMemo(() => {
    return articles.filter((article) => {
      const lowerSearch = searchTerm.toLowerCase();
      const matchesSearch =
        (article.title && article.title.toLowerCase().includes(lowerSearch)) ||
        (article.author && article.author.toLowerCase().includes(lowerSearch));
      const matchesStatus =
        !statusFilter ||
        (article.status &&
          article.status.toLowerCase() === statusFilter.toLowerCase());
      const matchesCategory =
        !categoryFilter ||
        (article.category &&
          article.category.toLowerCase() === categoryFilter.toLowerCase());

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [articles, searchTerm, statusFilter, categoryFilter]);

  const fetchArticleDetail = React.useCallback(
    async (articleId) => {
      if (!articleId) return;
      setIsDetailLoading(true);
      try {
        const detailResponse = await getArticleById(articleId);
        const adaptedDetail = adaptArticleData(
          detailResponse?.data || detailResponse
        );
        if (adaptedDetail) {
          setActiveArticle((prev) => ({
            ...prev,
            ...adaptedDetail,
          }));
        }
      } catch (err) {
        console.error("Gagal memuat detail artikel:", err);
        setPopupData({
          type: "error",
          title: "Gagal Memuat Detail Artikel",
          message:
            err?.response?.data?.message ||
            err.message ||
            "Tidak dapat memuat detail artikel. Silakan coba lagi.",
        });
        setShowPopup(true);
      } finally {
        setIsDetailLoading(false);
      }
    },
    [setActiveArticle, setPopupData, setShowPopup]
  );

  const handleAddArticle = () => {
    const userName = localStorage.getItem("user_name") || "";
    setActiveArticle({ author: userName });
    setModalMode("add");
    setIsModalOpen(true);
  };

  const handleViewArticle = (article) => {
    if (!article) return;
    setActiveArticle(article);
    setModalMode("view");
    setIsModalOpen(true);
    fetchArticleDetail(article?.id);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTimeout(() => {
      if (modalMode === "add") {
        setActiveArticle(null);
      }
      setModalMode("view");
    }, 300); // Wait for modal animation
  };

  const handleSwitchToEdit = () => {
    setModalMode("edit");
  };

  const handleSaveArticle = async (data) => {
    setIsSaving(true);
    try {
      if (modalMode === "add") {
        // Create new article
        const payload = {
          articleName: data.title,
          category: data.category,
          attachmentUrl: data.attachmentName || "",
          articleContent: data.content,
          article_status: data.status || "",
        };

        const response = await createArticle(payload);

        // Refresh article list
        const articlesResponse = await getManageArticles();
        const adaptedArticles = articlesResponse.data.map(adaptArticleData);
        setArticles(adaptedArticles);

        // Show success popup
        setPopupData({
          type: "success",
          title: "Artikel Berhasil Ditambahkan!",
          message: "Artikel baru telah berhasil ditambahkan ke database.",
        });
        setShowPopup(true);

        // Close modal after popup
        handleCloseModal();
      } else if (modalMode === "edit") {
        // First, update the article content
        const contentPayload = {
          knowledgeBaseId: data.id,
          articleName: data.title,
          category: data.category,
          articleContent: data.content,
          attachmentUrl: data.attachmentName || "",
        };
        await updateArticle(data.id, contentPayload);

        // Second, update the status to "Revision"
        const revisionNoteValue =
          typeof data.revisionNote === "string"
            ? data.revisionNote
            : typeof data.revision_note === "string"
              ? data.revision_note
              : "";
        const hasRevisionNote = Boolean(revisionNoteValue.trim());
        const statusPayload = {
          knowledgeBaseId: data.id,
          articleStatus: hasRevisionNote ? "Revision" : "Draft",
        };
        await updateArticle(data.id, statusPayload);

        // Refresh article list
        const articlesResponse = await getManageArticles();
        const adaptedArticles = articlesResponse.data.map(adaptArticleData);
        setArticles(adaptedArticles);

        // Show success popup
        const revisionInfo = hasRevisionNote
          ? `\nCatatan revisi:\n${revisionNoteValue.trim()}`
          : "";

        setPopupData({
          type: "success",
          title: "Artikel Berhasil Diperbarui!",
          message:
            "Perubahan artikel telah berhasil disimpan dan status diperbarui menjadi Revision." +
            revisionInfo,
        });
        setShowPopup(true);

        // Close modal after popup
        handleCloseModal();
      }
    } catch (err) {
      console.error("Error saving article:", err);
      // Show error popup
      setPopupData({
        type: "error",
        title: "Gagal Menyimpan Artikel",
        message:
          err.message ||
          "Terjadi kesalahan saat menyimpan artikel. Silakan coba lagi.",
      });
      setShowPopup(true);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRequestRevision = async (articleData, revisionNote) => {
    if (!articleData?.id) return;
    setIsSaving(true);
    try {
      const payload = {
        knowledgeBaseId: articleData.id,
        revisionNote,
        articleStatus: "Draft",
      };

      await updateArticle(articleData.id, payload);

      const articlesResponse = await getManageArticles();
      const adaptedArticles = articlesResponse.data.map(adaptArticleData);
      setArticles(adaptedArticles);

      setPopupData({
        type: "success",
        title: "Permintaan Revisi Terkirim",
        message: `Catatan revisi telah dikirim ke penulis artikel.\n\nCatatan:\n${revisionNote}`,
      });
      setShowPopup(true);
      handleCloseModal();
    } catch (err) {
      console.error("Error requesting revision:", err);
      setPopupData({
        type: "error",
        title: "Gagal Meminta Revisi",
        message:
          err.message ||
          "Terjadi kesalahan saat mengirim permintaan revisi. Silakan coba lagi.",
      });
      setShowPopup(true);
    } finally {
      setIsSaving(false);
    }
  };

  const handleValidateArticle = async (data) => {
    setIsSaving(true);
    try {
      const payload = {
        knowledgeBaseId: data.id,
        articleStatus: "Publish", // Only send the status and ID
      };

      await updateArticle(data.id, payload);

      // Refresh article list
      const articlesResponse = await getManageArticles();
      const adaptedArticles = articlesResponse.data.map(adaptArticleData);
      setArticles(adaptedArticles);

      // Show success popup
      setPopupData({
        type: "success",
        title: "Artikel Berhasil Divalidasi!",
        message: "Status artikel telah berhasil diubah menjadi 'Publish'.",
      });
      setShowPopup(true);

      // Close modal
      handleCloseModal();
    } catch (err) {
      console.error("Error validating article:", err);
      // Show error popup
      setPopupData({
        type: "error",
        title: "Gagal Memvalidasi Artikel",
        message:
          err.message ||
          "Terjadi kesalahan saat memvalidasi artikel. Silakan coba lagi.",
      });
      setShowPopup(true);
    } finally {
      setIsSaving(false);
    }
  };

  const handleClosePopup = () => {
    setShowPopup(false);
    setPopupData({});
  };

  const handleDeleteClick = (article) => {
    setArticleToDelete(article);
    setShowDeleteConfirm(true);
  };

  const handleConfirmDelete = async () => {
    if (!articleToDelete) return;

    setIsDeleting(true);
    try {
      await deleteArticle(articleToDelete.id);

      // Refresh article list
      const articlesResponse = await getManageArticles();
      const adaptedArticles = articlesResponse.data.map(adaptArticleData);
      setArticles(adaptedArticles);

      // Show success popup
      setPopupData({
        type: "success",
        title: "Artikel Berhasil Dihapus!",
        message: `Artikel "${articleToDelete.title}" telah berhasil dihapus dari database.`,
      });
      setShowPopup(true);
      setShowDeleteConfirm(false);
      setArticleToDelete(null);
    } catch (err) {
      console.error("Error deleting article:", err);
      setPopupData({
        type: "error",
        title: "Gagal Menghapus Artikel",
        message:
          err.response?.data?.message ||
          err.message ||
          "Terjadi kesalahan saat menghapus artikel. Silakan coba lagi.",
      });
      setShowPopup(true);
      setShowDeleteConfirm(false);
      setArticleToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteConfirm(false);
    setArticleToDelete(null);
  };

  const renderArticleContent = () => {
    if (loading) {
      return (
        <div className={`flex flex-col items-center justify-center min-h-[180px] ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
          <div className={`mx-auto h-8 w-8 animate-spin rounded-full border-4 ${isDarkMode ? "border-indigo-800 border-t-indigo-400" : "border-indigo-200 border-t-indigo-500"}`}></div>
          <p className="mt-2">Memuat artikel...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className={`flex items-center justify-center min-h-[180px] ${isDarkMode ? "text-red-400" : "text-red-500"}`}>
          <p className="text-center">Terjadi kesalahan: {error}</p>
        </div>
      );
    }

    if (filteredArticles.length === 0) {
      return (
        <p className={`text-center ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
          Tidak ada artikel yang sesuai dengan filter atau data belum tersedia.
        </p>
      );
    }

    return (
      <ArticleManagementTable
        articles={filteredArticles}
        onView={handleViewArticle}
        onDelete={handleDeleteClick}
        isDarkMode={isDarkMode}
      />
    );
  };

  return (
    <div className={`font-sans min-h-screen transition-colors duration-500 ${isDarkMode ? "bg-gray-950 text-gray-300" : "bg-gray-100 text-gray-900"}`}>
      <div
        className="relative"
        style={{
          backgroundImage: "url('/images/backgrounds/page-bg.png')",
          backgroundSize: "100%",
          backgroundPosition: "top center",
          backgroundRepeat: "no-repeat",
        }}
      >
        {isDarkMode && <div className="absolute inset-0 bg-black/40" />}
        <div className="relative z-10">
          <Navbar links={links} activeLink={pagePath} actions={actions} isDarkMode={isDarkMode} />

          <main className="container mx-auto px-4 pt-12 pb-4 space-y-6">
            <div className="text-center">
              <h1 className={`text-5xl font-bold ${isDarkMode ? "text-indigo-300" : "text-indigo-500"}`}>
                Kelola Artikel
              </h1>
            </div>

            <div className="pt-10 space-y-4">
              <ArticleManagementFilters
                searchTerm={searchTerm}
                onSearchTermChange={(event) => setSearchTerm(event.target.value)}
                statusFilter={statusFilter}
                onStatusChange={(event) => setStatusFilter(event.target.value)}
                categoryFilter={categoryFilter}
                onCategoryChange={(event) =>
                  setCategoryFilter(event.target.value)
                }
                categoryOptions={categoryOptions}
                isDarkMode={isDarkMode}
              />

              <div className="flex justify-end">
                <button
                  type="button"
                  className="inline-flex items-center justify-center gap-2 px-6 py-2 rounded-full bg-indigo-500 text-white font-semibold shadow-lg hover:bg-indigo-600 transition-colors"
                  onClick={handleAddArticle}
                >
                  <PlusCircle className="h-5 w-5" />
                  Tambah Artikel
                </button>
              </div>
            </div>
          </main>
        </div>
      </div>

      <main className="w-full px-0 pb-12 space-y-6">
        {renderArticleContent()}
      </main>

      <ArticleModal
        open={isModalOpen}
        mode={modalMode}
        article={activeArticle}
        layout={requestedLayout}
        isSaving={isSaving}
        isLoadingDetail={isDetailLoading}
        onClose={handleCloseModal}
        onSave={handleSaveArticle}
        onValidate={handleValidateArticle}
        onRequestRevision={handleRequestRevision}
        onSwitchToEdit={handleSwitchToEdit}
        isDarkMode={isDarkMode}
      />

      {showPopup && (
        <ResponsePopup
          {...popupData}
          onClose={handleClosePopup}
          isDarkMode={isDarkMode}
        />
      )}

      {showDeleteConfirm && articleToDelete && (
        <ConfirmDeletePopup
          title="Hapus Artikel"
          message={`Apakah Anda yakin ingin menghapus artikel "${articleToDelete.title}"? Tindakan ini tidak dapat dibatalkan.`}
          onConfirm={handleConfirmDelete}
          onCancel={handleCancelDelete}
          isDarkMode={isDarkMode}
          loading={isDeleting}
        />
      )}
    </div>
  );
}
