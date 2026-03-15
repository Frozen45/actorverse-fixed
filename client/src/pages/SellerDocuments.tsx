import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Upload, CheckCircle, AlertCircle, Clock, Download } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

interface Document {
  id: number;
  documentType: string;
  fileName: string;
  verificationStatus: "pending" | "approved" | "rejected";
  uploadedAt: string;
  rejectionReason?: string;
  fileUrl?: string;
}

export default function SellerDocuments() {
  const { user, isAuthenticated } = useAuth();
  const uploadMutation = trpc.documents.uploadDocument.useMutation();
  const [documents, setDocuments] = useState<Document[]>([
    {
      id: 1,
      documentType: "passport",
      fileName: "passport_scan.pdf",
      verificationStatus: "approved",
      uploadedAt: new Date().toISOString(),
    },
  ]);

  const [selectedType, setSelectedType] = useState<string>("passport");
  const [uploading, setUploading] = useState(false);

  const documentTypes = [
    { value: "passport", label: "Passport / Паспорт" },
    { value: "id_card", label: "ID Card / Удостоверение личности" },
    { value: "driver_license", label: "Driver License / Водительские права" },
    { value: "contract", label: "Rights Contract / Договор прав" },
    { value: "rights_certificate", label: "Rights Certificate / Сертификат прав" },
    { value: "photo", label: "Photo / Фото" },
    { value: "video", label: "Video / Видео" },
  ];

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold">Sign in Required</h1>
          <p className="text-foreground/60">Please sign in to manage documents</p>
          <a href="/">
            <Button className="bg-accent hover:bg-accent/90">Go to Home</Button>
          </a>
        </div>
      </div>
    );
  }

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 50 * 1024 * 1024) {
      toast.error("File too large. Maximum 50MB allowed.");
      return;
    }

    setUploading(true);
    try {
      const reader = new FileReader();
      reader.onerror = () => {
        toast.error("Failed to read file");
        setUploading(false);
      };
      reader.onload = async (event) => {
        try {
          const fileData = (event.target?.result as string).split(',')[1] || '';
          const result = await uploadMutation.mutateAsync({
            documentType: selectedType,
            fileName: file.name,
            fileData: fileData,
          });
          
          if (result.success) {
            const newDoc: Document = {
              id: Date.now(),
              documentType: selectedType,
              fileName: file.name,
              verificationStatus: "pending",
              uploadedAt: new Date().toISOString(),
              fileUrl: result.fileUrl,
            };
            
            setDocuments([...documents, newDoc]);
            toast.success("Document uploaded successfully to S3!");
          }
        } catch (error) {
          // FIX VULN-024: Don't log sensitive data to console in production
          if (process.env.NODE_ENV === 'development') {
            console.error('Upload error:', error);
          }
          toast.error("Failed to upload document to S3");
        } finally {
          setUploading(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      toast.error("Failed to process file");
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
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 glass-effect border-b border-border/50">
        <div className="container h-16 flex items-center justify-between">
          <a href="/" className="text-xl font-bold gradient-text">ActorVerse</a>
          <div className="flex items-center gap-4">
            <span className="text-foreground/60">{user?.name}</span>
            <a href="/" className="text-foreground/60 hover:text-accent">Back</a>
          </div>
        </div>
      </nav>

      <div className="container section-padding">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Header */}
          <div className="space-y-2">
            <h1 className="text-4xl font-bold">Documents & Rights / Документы и права</h1>
            <p className="text-foreground/60">Upload verification documents to S3 and manage your content generation rights</p>
          </div>

          {/* Upload Section */}
          <Card className="p-8 bg-card/50 border-border/50">
            <h2 className="text-2xl font-semibold mb-6">Upload Document / Загрузить документ</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground/80 mb-2">
                  Document Type / Тип документа
                </label>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  {documentTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="border-2 border-dashed border-border/50 rounded-lg p-12 text-center hover:border-primary/50 transition-colors">
                <input
                  type="file"
                  onChange={handleFileSelect}
                  disabled={uploading}
                  className="hidden"
                  id="document-upload"
                  accept="image/*,.pdf,.mp4,.webm"
                />
                <label htmlFor="document-upload" className="cursor-pointer block">
                  <Upload className="w-10 h-10 mx-auto mb-3 text-foreground/60" />
                  <p className="text-lg font-medium text-foreground mb-1">
                    {uploading ? "Uploading to S3..." : "Click to upload or drag and drop"}
                  </p>
                  <p className="text-sm text-foreground/40">PNG, JPG, PDF, MP4 up to 50MB</p>
                </label>
              </div>

              <Button
                onClick={() => document.getElementById("document-upload")?.click()}
                disabled={uploading}
                className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
              >
                {uploading ? "Uploading..." : "Select File"}
              </Button>
            </div>
          </Card>

          {/* Documents List */}
          {documents.length > 0 && (
            <Card className="p-8 bg-card/50 border-border/50">
              <h2 className="text-2xl font-semibold mb-6">Your Documents / Ваши документы</h2>
              
              <div className="space-y-4">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between p-6 bg-background/50 rounded-lg border border-border/30 hover:border-border/60 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        {getStatusIcon(doc.verificationStatus)}
                        <p className="font-semibold text-lg text-foreground">{doc.fileName}</p>
                      </div>
                      <p className="text-sm text-foreground/60 mb-1">
                        {documentTypes.find((t) => t.value === doc.documentType)?.label}
                      </p>
                      {doc.rejectionReason && (
                        <p className="text-sm text-red-500 mt-2">Reason: {doc.rejectionReason}</p>
                      )}
                      {doc.fileUrl && (
                        <p className="text-xs text-foreground/40 mt-2">Stored in S3</p>
                      )}
                    </div>
                    <div className="text-right space-y-2">
                      <span className="inline-block px-4 py-2 rounded-full text-sm font-semibold bg-primary/10 text-primary">
                        {getStatusLabel(doc.verificationStatus)}
                      </span>
                      <p className="text-xs text-foreground/60">
                        {new Date(doc.uploadedAt).toLocaleDateString()}
                      </p>
                      {doc.fileUrl && (
                        <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer">
                          <Button
                            size="sm"
                            variant="outline"
                            className="w-full flex items-center justify-center gap-2 mt-2"
                          >
                            <Download className="w-4 h-4" />
                            Download
                          </Button>
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Rights Info */}
          <Card className="p-8 bg-gradient-to-br from-primary/10 to-accent/10 border-primary/20">
            <h2 className="text-2xl font-semibold mb-4">Generation Rights / Права на генерацию</h2>
            <div className="space-y-3 text-foreground/80">
              <p>✓ Photo Generation / Генерация фото - Approved</p>
              <p>✓ Video Generation / Генерация видео - Approved</p>
              <p>✓ Commercial Use / Коммерческое использование - Approved</p>
              <p>✓ Personal Use / Личное использование - Approved</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
