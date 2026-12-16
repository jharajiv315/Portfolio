import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import { UploadCloud, X } from "lucide-react";
import SpecialLoadingButton from "./SpecialLoadingButton";
import { useDispatch, useSelector } from "react-redux";
import {
  addNewSoftwareApplication,
  clearAllSoftwareAppErrors,
  getAllSoftwareApplications,
  resetSoftwareApplicationSlice,
} from "@/store/slices/softwareApplicationSlice";

const AddSoftwareApplications = () => {
  const [name, setName] = useState("");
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

  const { loading, error, message } = useSelector(
    (state) => state.softwareApplications
  );

  const dispatch = useDispatch();
  const handleAddSoftwareApp = (e) => {
    e.preventDefault();
    if (!name.trim() || !svg) {
      toast.error("Please provide an application name and icon.");
      return;
    }
    const formData = new FormData();
    formData.append("name", name.trim());
    formData.append("svg", svg);
    dispatch(addNewSoftwareApplication(formData));
  };

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearAllSoftwareAppErrors());
    }
    if (message) {
      toast.success(message);
      dispatch(resetSoftwareApplicationSlice());
      dispatch(getAllSoftwareApplications());
      setName("");
      setSvg(null);
      setSvgPreview("");
    }
  }, [dispatch, error, message]);

  return (
    <div className="mx-auto w-full max-w-2xl px-5 py-8 sm:py-10">
      <form onSubmit={handleAddSoftwareApp} className="apple-card p-6 sm:p-8">
        <div className="border-b border-border/70 pb-6">
          <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
            Tools &amp; Developer Software
          </span>
          <h2 className="mt-1 font-semibold tracking-tight text-foreground">
            Add Software Application
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Add software tools, development environments, and applications in your daily workflow.
          </p>
        </div>

        <div className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="app-name"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            >
              Application Name
            </label>
            <input
              id="app-name"
              type="text"
              className="apple-input"
              placeholder="Visual Studio Code"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Application Icon (SVG / PNG)
            </label>
            <div className="apple-dropzone relative flex flex-col items-center justify-center px-6 py-8 text-center">
              {svgPreview ? (
                <div className="relative flex flex-col items-center gap-3">
                  <img
                    className="h-16 w-16 rounded-xl border border-border bg-white p-2 object-contain shadow-xs"
                    alt="Application Icon Preview"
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
                      htmlFor="app-file-upload"
                      className="cursor-pointer font-semibold text-primary hover:underline underline-offset-4"
                    >
                      <span>Upload an icon</span>
                      <input
                        id="app-file-upload"
                        name="app-file-upload"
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
              Add Tool
            </Button>
          ) : (
            <SpecialLoadingButton content="Adding Application" />
          )}
        </div>
      </form>
    </div>
  );
};

export default AddSoftwareApplications;
