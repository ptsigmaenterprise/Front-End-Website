import React, { useState } from "react";
import { Star, Calendar } from "lucide-react";

const StarRating = ({ rating, setRating, size = "md" }) => {
  const sizeClasses = size === "sm" ? "h-6 w-6" : "h-7 w-7";
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${sizeClasses} cursor-pointer transition-colors ${
            star <= rating ? "text-yellow-400 fill-yellow-400" : "text-slate-300"
          }`}
          onClick={() => setRating(star)}
        />
      ))}
    </div>
  );
};

const RatingCategory = ({ label, rating, setRating }) => (
  <div className="flex flex-col gap-1">
    <span className="text-sm font-medium text-slate-700">{label}</span>
    <StarRating rating={rating} setRating={setRating} size="sm" />
  </div>
);

export default function FeedbackForm({ ticketCode, onSubmit, isSubmitting }) {
  const [ratings, setRatings] = useState({
    csat: 0,
    speed: 0,
    clarity: 0,
    professionalism: 0,
    effort: 0,
  });
  const [comment, setComment] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);

  const updateRating = (key, value) => {
    setRatings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Check all ratings are filled
    const allRatingsFilled = Object.values(ratings).every((r) => r > 0);
    if (!allRatingsFilled) {
      alert("Silakan isi semua rating (1-5 bintang) sebelum mengirim.");
      return;
    }
    
    if (!privacyAccepted) {
      alert("Silakan setujui Kebijakan Privasi sebelum mengirim.");
      return;
    }
    
    onSubmit({ ratings, comment });
  };

  const currentDate = new Date().toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  return (
    <div className="w-full max-w-4xl mx-auto flex rounded-3xl shadow-2xl overflow-hidden">
      {/* Left Side - Decorative */}
      <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-indigo-100 via-indigo-200 to-indigo-300 relative p-10 flex-col justify-center">
        {/* Logo background */}
        <div className="absolute inset-0 flex items-center justify-center opacity-30">
          <img
            src="/images/logos/sedia-logo.png"
            alt=""
            className="w-3/4 h-auto object-contain"
          />
        </div>

        <div className="relative z-10">
          <p className="text-indigo-600 font-medium mb-2 flex items-center gap-2">
            <span className="w-6 h-0.5 bg-indigo-600"></span>
            Rate our services
          </p>
          <h1 className="text-4xl font-bold text-slate-800 leading-tight mb-4">
            Untuk kami
            <br />
            yang lebih baik!
          </h1>
          <p className="text-slate-600 text-sm leading-relaxed">
            Lorem ipsum dolor sit amet consectetur adipiscing elit posuere vel
            venenatis eu sit massa volutpat massa rhoncus odio feugiat tellus,
            elit massa sed.
          </p>
        </div>
      </div>

      {/* Right Side - Form */}
      <form
        onSubmit={handleSubmit}
        className="w-full md:w-1/2 bg-white p-8 flex flex-col"
      >
        {/* Header with date and ticket ID */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2 text-slate-500 text-sm">
            <Calendar className="h-4 w-4" />
            <span>{currentDate}</span>
          </div>
          <span className="bg-indigo-100 text-indigo-700 text-xs font-medium px-3 py-1 rounded-full">
            id Tiket : {ticketCode || "Loading..."}
          </span>
        </div>

        {/* Rating Categories - 2 columns */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-4 mb-6">
          <RatingCategory
            label="Kepuasan Layanan (CSAT)"
            rating={ratings.csat}
            setRating={(val) => updateRating("csat", val)}
          />
          <RatingCategory
            label="Kecepatan Respon (Speed)"
            rating={ratings.speed}
            setRating={(val) => updateRating("speed", val)}
          />
          <RatingCategory
            label="Kejelasan Solusi (Clarity)"
            rating={ratings.clarity}
            setRating={(val) => updateRating("clarity", val)}
          />
          <RatingCategory
            label="Keramahan & Profesionalitas"
            rating={ratings.professionalism}
            setRating={(val) => updateRating("professionalism", val)}
          />
          <div className="col-span-2 flex justify-center">
            <div className="w-1/2">
              <RatingCategory
                label="Kemudahan Proses (Effort Score)"
                rating={ratings.effort}
                setRating={(val) => updateRating("effort", val)}
              />
            </div>
          </div>
        </div>

        {/* Comment Section */}
        <div className="mb-4">
          <label
            htmlFor="comment"
            className="block text-sm font-medium text-slate-700 mb-2"
          >
            Masukan tambahan
          </label>
          <textarea
            id="comment"
            name="comment"
            rows="4"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none text-sm"
            placeholder="Berikan Masukkan anda untuk kami yang lebih baik.."
          ></textarea>
        </div>

        {/* Privacy Checkbox */}
        <div className="flex items-center gap-2 mb-6">
          <input
            type="checkbox"
            id="privacy"
            checked={privacyAccepted}
            onChange={(e) => setPrivacyAccepted(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <label htmlFor="privacy" className="text-sm text-slate-600">
            Saya telah membaca dan menerima Kebijakan Privasi.
          </label>
        </div>

        {/* Submit Button */}
        <div className="flex justify-center">
          <button
            type="submit"
            disabled={isSubmitting}
            className="font-bold bg-indigo-500 text-white px-12 py-3 rounded-full hover:bg-indigo-600 disabled:bg-indigo-300 disabled:cursor-not-allowed transition-all uppercase tracking-wide"
          >
            {isSubmitting ? "Mengirim..." : "Kirim"}
          </button>
        </div>
      </form>
    </div>
  );
}
