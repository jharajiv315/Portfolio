import {
  addNewSkill,
  clearAllSkillErrors,
  getAllSkills,
  resetSkillSlice,
} from "@/store/slices/skillSlice";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { UploadCloud, X } from "lucide-react";
import SpecialLoadingButton from "./SpecialLoadingButton";

const AddSkill = () => {
  const [title, setTitle] = useState("");
  const [proficiency, setProficiency] = useState("");
  const [svg, setSvg] = useState(null);
  const [svgPreview, setSvgPreview] = useState("");

  const handleSvg = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      setSvgPreview(reader.result);
      setSvg(file);
    };
  };

  const clearFile = () => {
    setSvg(null);
    setSvgPreview("");
  };

  const { loading, message, error } = useSelector((state) => state.skill);
  const dispatch = useDispatch();

  const handleAddNewSkill = (e) => {
    e.preventDefault();
    if (!title.trim() || !proficiency || !svg) {
      toast.error("Please provide a skill title, proficiency, and icon.");
      return;
    }
    const formData = new FormData();
    formData.append("title", title.trim());
    formData.append("proficiency", proficiency);
    formData.append("svg", svg);
    dispatch(addNewSkill(formData));
  };

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearAllSkillErrors());
    }
    if (message) {
      toast.success(message);
      setTitle("");
      setProficiency("");
      setSvg(null);
      setSvgPreview("");
      dispatch(resetSkillSlice());
      dispatch(getAllSkills());
    }
  }, [dispatch, error, message]);

  return (
    <div className="mx-auto w-full max-w-2xl px-5 py-8 sm:py-10">
      <form onSubmit={handleAddNewSkill} className="apple-card p-6 sm:p-8">
        <div className="border-b border-border/70 pb-6">
          <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
            Skills &amp; Capabilities
          </span>
          <h2 className="mt-1 font-semibold tracking-tight text-foreground">
            Add New Skill
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Register a technical skill, programming language, or engineering competency.
          </p>
        </div>

        <div className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="skill-title"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            >
              Skill Title
            </label>
            <input
              id="skill-title"
              type="text"
              className="apple-input"
              placeholder="React.js"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="skill-proficiency"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            >
              Proficiency (%)
            </label>
            <input
              id="skill-proficiency"
              type="number"
              min="1"
              max="100"
              className="apple-input"
              placeholder="85"
              value={proficiency}
              onChange={(e) => setProficiency(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Skill Icon (SVG / PNG)
            </label>
            <div className="apple-dropzone relative flex flex-col items-center justify-center px-6 py-8 text-center">
              {svgPreview ? (
                <div className="relative flex flex-col items-center gap-3">
                  <img
                    className="h-16 w-16 rounded-xl border border-border bg-white p-2 object-contain shadow-xs"
                    alt="Skill Icon Preview"
                    src={svgPreview}
                  />
                  <button
                    type="button"
                    onClick={clearFile}
                    className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-accent/80 text-primary">
                    <UploadCloud className="h-5 w-5" />
                  </div>
                  <div className="mt-3 flex items-center text-sm text-muted-foreground">
                    <label
                      htmlFor="skill-file-upload"
                      className="cursor-pointer font-semibold text-primary hover:underline underline-offset-4"
                    >
                      <span>Upload an icon</span>
                      <input
                        id="skill-file-upload"
                        name="skill-file-upload"
                        type="file"
                        accept="image/*,.svg"
                        className="sr-only"
                        onChange={handleSvg}
                      />
                    </label>
                    <span className="pl-1">or drag and drop</span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground/80">
                    SVG, PNG, JPG up to 10MB
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-end border-t border-border/70 pt-6">
          {!loading ? (
            <Button type="submit" className="w-full sm:w-auto px-8 rounded-xl">
              Add Skill
            </Button>
          ) : (
            <SpecialLoadingButton content="Adding New Skill" />
          )}
        </div>
      </form>
    </div>
  );
};

export default AddSkill;
