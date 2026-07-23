import { useContext, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, UploadCloud, ImageIcon, X, Loader2, ScanLine, ShieldCheck, Clock3 } from "lucide-react";
import { BatchesContext } from "../context/BatchesContext";
const FABRIC_TYPES = ["Cotton Poplin", "Polyester Blend", "Denim Twill", "Linen", "Rayon Jersey", "Cotton Voile"];

const NewBatchPage = () => {
  const navigate = useNavigate();
  const { addBatch } = useContext(BatchesContext);
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fabricType, setFabricType] = useState(FABRIC_TYPES[0]);
  const [meters, setMeters] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleFile = (selected) => {
    if (!selected) return;
    if (!selected.type.startsWith("image/")) {
      toast.error("Please upload an image file");
      return;
    }
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const clearFile = () => {
    setFile(null);
    setPreviewUrl(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error("Please attach a fabric image first");
      return;
    }
    if (!meters) {
      toast.error("Please enter the batch length");
      return;
    }

    setSubmitting(true);
    try {
      const newBatch = await addBatch({
        fabricType,
        meters,
        file,
      });
      toast.success("Batch submitted for analysis!");
      navigate(`/batches/${newBatch.id}`);
    } catch (error) {
      toast.error(
        error.response?.data?.error ||
          "Cannot reach the analysis service. Start the backend and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl">
      <button
        onClick={() => navigate("/batches")}
        className="flex items-center gap-2 text-slate-500 hover:text-slate-900 font-semibold text-sm mb-6 transition-colors"
      >
        <ArrowLeft size={16} />
        Back to Batches
      </button>

      <div className="mb-8 flex flex-col gap-5 rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 p-7 text-white shadow-2xl shadow-blue-950/20 sm:flex-row sm:items-end sm:justify-between">
        <div>
        <div className="mb-3 flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-blue-100"><ScanLine size={14} /> AI INSPECTION</div>
        <h1 className="text-3xl font-black">Create inspection batch</h1>
        <p className="text-slate-600 mt-1">
          Upload a fabric scan for AI-powered defect detection
        </p>
        </div>
        <div className="flex gap-5 text-xs text-slate-300"><span className="flex items-center gap-1.5"><Clock3 size={15} className="text-blue-300" /> Fast results</span><span className="flex items-center gap-1.5"><ShieldCheck size={15} className="text-emerald-300" /> Secure storage</span></div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-6 lg:grid-cols-[1fr_260px]"
      >
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 space-y-6">
        {/* Dropzone */}
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">
            Fabric Image
          </label>
          {!previewUrl ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`flex flex-col items-center justify-center gap-3 border-2 border-dashed rounded-2xl py-14 px-4 cursor-pointer transition-colors ${
                isDragging
                  ? "border-blue-500 bg-blue-50"
                  : "border-slate-300 hover:border-slate-400 bg-slate-50"
              }`}
            >
              <div className="w-12 h-12 rounded-xl bg-white shadow flex items-center justify-center">
                <UploadCloud className="text-blue-600" size={22} />
              </div>
              <div className="text-center">
                <p className="font-bold text-slate-900 text-sm">
                  Drag &amp; drop a fabric image, or click to browse
                </p>
                <p className="text-slate-500 text-xs mt-1">
                  PNG or JPG, up to 10MB
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
            </div>
          ) : (
            <div className="relative rounded-xl overflow-hidden border border-slate-200">
              <img
                src={previewUrl}
                alt="Fabric preview"
                className="w-full h-56 object-cover"
              />
              <button
                type="button"
                onClick={clearFile}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-slate-900/70 text-white flex items-center justify-center hover:bg-slate-900 transition-colors"
                aria-label="Remove image"
              >
                <X size={16} />
              </button>
              <div className="absolute bottom-0 left-0 right-0 bg-slate-900/70 text-white text-xs font-semibold px-3 py-2 flex items-center gap-2">
                <ImageIcon size={14} />
                {file?.name}
              </div>
            </div>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              Fabric Type
            </label>
            <select
              value={fabricType}
              onChange={(e) => setFabricType(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            >
              {FABRIC_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              Length (meters)
            </label>
            <input
              type="number"
              min="1"
              value={meters}
              onChange={(e) => setMeters(e.target.value)}
              placeholder="e.g. 450"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Submitting...
            </>
          ) : (
            "Analyze Batch"
          )}
        </button>
        </div>
        <aside className="rounded-3xl border border-blue-100 bg-blue-50/70 p-6">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-600">Inspection flow</p>
          {["Upload a clear fabric close-up", "Add fabric type and batch length", "Review AI quality and defect report"].map((step, index) => <div key={step} className="mt-5 flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-black text-white">{index + 1}</span><p className="text-sm font-semibold leading-5 text-slate-700">{step}</p></div>)}
          <div className="mt-7 border-t border-blue-100 pt-5 text-xs leading-5 text-slate-500">For the best result, use a well-lit image that fills the frame with fabric texture.</div>
        </aside>
      </form>
    </div>
  );
};

export default NewBatchPage;
