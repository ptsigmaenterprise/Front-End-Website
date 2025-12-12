import React from "react";
import { X } from "lucide-react";

const AssetDetailPopup = ({ asset, onClose }) => {
  // Handle both single asset and array of assets
  const assets = Array.isArray(asset) ? asset : [asset];
  const hasMultipleAssets = assets.length > 1;

  return (
    <div
      className="fixed inset-0 bg-[rgba(0,0,0,0.6)] backdrop-blur-sm z-[60] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-indigo-500 px-6 py-4 text-white rounded-t-lg flex justify-between items-center">
          <h3 className="text-xl font-bold">
            {hasMultipleAssets ? `Detail Aset (${assets.length})` : "Detail Aset"}
          </h3>
          <button onClick={onClose} className="text-indigo-200 hover:text-white">
            <X size={24} />
          </button>
        </div>
        <div className="p-6 bg-white rounded-b-lg overflow-y-auto max-h-[calc(80vh-80px)]">
          {assets.map((singleAsset, index) => (
            <div key={singleAsset.asset_id || index} className={`text-sm space-y-2 text-gray-800 ${index > 0 ? "mt-6 pt-6 border-t border-gray-300" : ""}`}>
              {hasMultipleAssets && (
                <h4 className="font-bold text-base mb-3 text-indigo-600">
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
