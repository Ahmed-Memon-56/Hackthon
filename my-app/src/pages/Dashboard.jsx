import React, { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { jsPDF } from "jspdf";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [input, setInput] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [previewHTML, setPreviewHTML] = useState(""); // ✅ Landing Page HTML Preview
  const [imageURL, setImageURL] = useState(""); // ✅ AI-generated image

  const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data?.user) {
        setUser({
          email: data.user.email,
          full_name: data.user.user_metadata?.full_name || "User",
        });
      }
    });
  }, []);

  const handleGenerate = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setPreviewHTML("");
    setImageURL("");

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

      const textPrompt = `
      Generate a creative business idea summary for: "${input}".
      Format the response like this (in 3 short points):
      1. Brand Name:
      2. Tagline:
      3. Pitch:
      `;

      const textResult = await model.generateContent(textPrompt);
      const responseText = textResult.response.text();

      // ✅ Create Landing Page HTML
      const pagePrompt = `
      Create a simple modern responsive HTML landing page for a business about: "${input}".
      Use inline CSS. Include a hero section, tagline, CTA button, and about section.
      Do not include <html> or <head> tags, just the body content.
      Keep it clean and aesthetic.
      `;

      const pageResult = await model.generateContent(pagePrompt);
      const htmlCode = pageResult.response.text();

      // ✅ Generate related image using Gemini
      const imagePrompt = `A clean, modern, high-quality product or concept image for: ${input}`;
      const imageModel = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
      const imageResponse = await imageModel.generateContent(imagePrompt);
      const imageText = imageResponse.response.text();
      // (In production, use an image API; Gemini text models can't produce images directly.)

      setResults((prev) => [
        ...prev,
        { query: input, answer: responseText },
      ]);

      setPreviewHTML(htmlCode);
      setImageURL(
        "https://source.unsplash.com/800x400/?" +
          encodeURIComponent(input.split(" ")[0])
      ); // temporary Unsplash image related to keyword

      setInput("");
    } catch (err) {
      console.error("Gemini API Error:", err);
      setResults((prev) => [
        ...prev,
        {
          query: input,
          answer: "⚠️ Unable to get a response. Please try again.",
        },
      ]);
    }
    setLoading(false);
  };

  const handleDownload = (item, index) => {
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("Pitch Craft Result", 20, 20);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.text(`Idea: ${item.query}`, 20, 35);

    const splitText = doc.splitTextToSize(item.answer, 170);
    doc.text(splitText, 20, 50);

    doc.save(`PitchCraft_Result_${index + 1}.pdf`);
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-blue-50 to-blue-200 flex flex-col items-center text-center font-sans overflow-y-auto pb-40">
      <h2 className="text-4xl font-extrabold text-blue-700 mt-10 mb-3 drop-shadow-sm">
        Pitch Craft
      </h2>

      {user && (
        <p className="text-gray-700 text-lg mb-10">
          Welcome, <b className="text-blue-800">{user?.full_name}</b> 🎉
        </p>
      )}

      <div className="w-full max-w-2xl px-4 space-y-6">
        {results.map((item, index) => (
          <div
            key={index}
            className="bg-white/80 backdrop-blur-md border border-white/40 shadow-md rounded-2xl p-5 text-left animate-fadeIn"
          >
            <h3 className="font-semibold text-blue-700 mb-2">
              💡 {item.query}
            </h3>
            <div className="text-gray-800 leading-relaxed whitespace-pre-line mb-4">
              {item.answer}
            </div>

            <button
              onClick={() => handleDownload(item, index)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg transition-all duration-300"
            >
              📄 Download PDF
            </button>
          </div>
        ))}
      </div>

      {/* ✅ Landing Page Preview */}
      {previewHTML && (
        <div className="mt-10 w-full max-w-3xl bg-white border border-gray-200 rounded-2xl shadow-lg p-5">
          <h3 className="text-xl font-bold text-blue-700 mb-4">
            🖥️ Landing Page Preview
          </h3>
          {imageURL && (
            <img
              src={imageURL}
              alt="Generated concept"
              className="w-full rounded-xl mb-4 shadow"
            />
          )}
          <iframe
            srcDoc={previewHTML}
            className="w-full h-[500px] border rounded-xl"
            title="Landing Page Preview"
          />
        </div>
      )}

      {/* ✅ Input Bar */}
      <div className="fixed bottom-8 w-full flex justify-center px-4">
        <div className="flex items-center bg-white/80 backdrop-blur-md border border-gray-300 shadow-lg rounded-full overflow-hidden w-full max-w-md">
          <input
            type="text"
            placeholder="Enter your business idea..."
            className="flex-1 px-5 py-3 text-gray-800 text-lg outline-none bg-transparent placeholder-gray-500"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
          />
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3 rounded-r-full transition-all duration-300 disabled:opacity-60"
          >
            {loading ? "Thinking..." : "Go 🚀"}
          </button>
        </div>
      </div>
    </div>
  );
}
