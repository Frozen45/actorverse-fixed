import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Upload, CheckCircle, AlertCircle, Clock } from "lucide-react";
import { toast } from "sonner";

interface Document {
  id: number;
  documentType: string;
  fileName: string;
  verificationStatus: "pending" | "approved" | "rejected";
  uploadedAt: string;
  rejectionReason?: string;
}

interface DocumentUploadProps {
  documents?: Document[];
  onUpload?: (file: File, documentType: string) => Promise<void>;
}

export default function DocumentUpload({ documents = [], onUpload }: DocumentUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [selectedType, setSelectedType] = useState<string>("passport");

  const documentTypes = [
    { value: "passport", label: "Passport / Паспорт" },
    { value: "id_card", label: "ID Card / Удостоверение личности" },
    { value: "driver_license", label: "Driver License / Водительские права" },
    { value: "contract", label: "Rights Contract / Договор прав" },
    { value: "rights_certificate", label: "Rights Certificate / Сертификат прав" },
    { value: "photo", label: "Photo / Фото" },
    { value: "video", label: "Video / Видео" },
  ];

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // FIX VULN-018: Consistent file size limit with server (10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error("File too large. Maximum 10MB allowed.");
      return;
    }

    setUploading(true);
    try {
      if (onUpload) {
        await onUpload(file, selectedType);
        toast.success("Document uploaded successfully!");
      }
    } catch (error) {
      toast.error("Failed to upload document");
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "rejected":
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      case "pending":
        return <Clock className="w-5 h-5 text-yellow-500" />;
      default:
        return null;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "approved":
        return "Approved / Одобрено";
      case "rejected":
        return "Rejected / Отклонено";
      case "pending":
        return "Pending / На рассмотрении";
      default:
        return status;
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload Form */}
      <Card className="p-6 bg-card/50 border-border/50">
        <h3 className="text-lg font-semibold mb-4 text-foreground">Upload Documents / Загрузить документы</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground/80 mb-2">
              Document Type / Тип документа
            </label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {documentTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div className="border-2 border-dashed border-border/50 rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
            <input
              type="file"
              onChange={handleFileSelect}
              disabled={uploading}
              className="hidden"
              id="document-upload"
              accept="image/*,.pdf"
            />
            <label htmlFor="document-upload" className="cursor-pointer">
              <Upload className="w-8 h-8 mx-auto mb-2 text-foreground/60" />
              <p className="text-sm text-foreground/60">
                {uploading ? "Uploading..." : "Click to upload or drag and drop"}
              </p>
              <p className="text-xs text-foreground/40 mt-1">PNG, JPG, PDF up to 10MB</p>
            </label>
          </div>

          <Button
            onClick={() => document.getElementById("document-upload")?.click()}
            disabled={uploading}
            className="w-full"
          >
            {uploading ? "Uploading..." : "Select File"}
          </Button>
        </div>
      </Card>

      {/* Documents List */}
      {documents.length > 0 && (
        <Card className="p-6 bg-card/50 border-border/50">
          <h3 className="text-lg font-semibold mb-4 text-foreground">Your Documents / Ваши документы</h3>
          
          <div className="space-y-3">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between p-4 bg-background/50 rounded-lg border border-border/30"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    {getStatusIcon(doc.verificationStatus)}
                    <p className="font-medium text-foreground">{doc.fileName}</p>
                  </div>
                  <p className="text-xs text-foreground/60">
                    {documentTypes.find((t) => t.value === doc.documentType)?.label}
                  </p>
                  {doc.rejectionReason && (
                    <p className="text-xs text-red-500 mt-1">Reason: {doc.rejectionReason}</p>
                  )}
                </div>
                <div className="text-right">
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary">
                    {getStatusLabel(doc.verificationStatus)}
                  </span>
                  <p className="text-xs text-foreground/60 mt-1">
                    {new Date(doc.uploadedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
