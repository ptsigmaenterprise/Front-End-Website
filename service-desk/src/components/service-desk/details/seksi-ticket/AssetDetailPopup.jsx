import React from "react";
import { X } from "lucide-react";

const AssetDetailPopup = ({ asset, onClose, isDarkMode }) => {
  // Handle both single asset and array of assets
  const assets = Array.isArray(asset) ? asset : [asset];
  const hasMultipleAssets = assets.length > 1;

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className={`rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] overflow-hidden ${isDarkMode ? "bg-gray-800" : "bg-white"}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`px-6 py-4 rounded-t-lg flex justify-between items-center ${isDarkMode ? "bg-indigo-800 text-white" : "bg-indigo-500 text-white"}`}>
          <h3 className="text-xl font-bold">
            {hasMultipleAssets ? `Detail Aset (${assets.length})` : "Detail Aset"}
          </h3>
          <button onClick={onClose} className={isDarkMode ? "text-indigo-300 hover:text-white" : "text-indigo-200 hover:text-white"}>
            <X size={24} />
          </button>
        </div>
        <div className={`p-6 rounded-b-lg overflow-y-auto max-h-[calc(80vh-80px)] ${isDarkMode ? "bg-gray-800 text-gray-300" : "bg-white text-gray-800"}`}>
          {assets.map((singleAsset, index) => (
            <div key={singleAsset.asset_id || index} className={`text-sm space-y-2 ${index > 0 ? "mt-6 pt-6 border-t border-gray-300 dark:border-gray-600" : ""}`}>
              {hasMultipleAssets && (
                <h4 className={`font-bold text-base mb-3 ${isDarkMode ? "text-indigo-400" : "text-indigo-600"}`}>
                  Aset {index + 1}
                </h4>
              )}
              <p>
                <strong>Nama:</strong> {singleAsset.name || "-"}
              </p>
              <p>
                <strong>ID Aset:</strong> {singleAsset.asset_id || "-"}
              </p>
              <p>
                <strong>Kategori:</strong> {singleAsset.category || "-"}
              </p>
              <p>
                <strong>Sub Kategori:</strong> {singleAsset.sub_category || "-"}
              </p>
              <p>
                <strong>Departemen:</strong> {singleAsset.department || "-"}
              </p>
              <p>
                <strong>No. Seri:</strong> {singleAsset.serial_number || "-"}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AssetDetailPopup;
