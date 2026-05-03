import { InputBox, FormButton} from "../../CommonComponents/InputBox";
import { useEffect, useState } from "react";
import { FileUploader } from "react-drag-drop-files";
import { FileUploadChild } from "../../CommonComponents/CustomHooks";
import AddBoxRoundedIcon from '@mui/icons-material/AddBoxRounded';
import DeleteRoundedIcon from '@mui/icons-material/DeleteRounded';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import { Dialog, DialogTitle, DialogContent } from "@mui/material";


const AdditionalDocuments = ({
    handleBack,
    handleSubmit,
    additionalDocumentsForm,
    setAdditionalDocumentsForm,
    inputrefs,

}) => {

    useEffect(() => {
        inputrefs?.current['txtCaption_0']?.focus();
    }, []);
    const [showModalBox, setShowModalBox] = useState(false);
    const [previewBase64, setPreviewBase64] = useState("");
    const [previewExt, setPreviewExt] = useState("");

    const fileTypes = ["jpg", "jpeg", "png", "pdf"];

    /* ================= ADD ================= */
    const addNewDocument = () => {
        setAdditionalDocumentsForm(prev => [
            ...prev,
            {
                caption: "",
                additionalDocumentUploadFile: "",
                fileName: "",
                fileExt: ""
            }
        ]);
    };

    /* ================= DELETE ================= */
    const deleteDocument = (index) => {
        setAdditionalDocumentsForm(prev =>
            prev.filter((_, i) => i !== index)
        );
    };

    /* ================= CHANGE ================= */
    const handleChange = (index, field, value) => {
        setAdditionalDocumentsForm(prev =>
            prev.map((item, i) =>
                i === index ? { ...item, [field]: value } : item
            )
        );
    };

    /* ================= FILE UPLOAD ================= */
    const handleFileUploadDocuments = (file, index) => {
        const ext = file.name.split(".").pop().toLowerCase();
        if (!fileTypes.includes(ext)) {
            alert("Invalid file type");
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            const base64Data = reader.result.split(",")[1];

            setAdditionalDocumentsForm(prev =>
                prev.map((item, i) =>
                    i === index
                        ? {
                            ...item,
                            additionalDocumentUploadFile: base64Data,
                            fileName: file.name.replace(`.${ext}`, ""),
                            fileExt: ext
                        }
                        : item
                )
            );
        };
        reader.readAsDataURL(file);
    };


    /* ================= PREVIEW ================= */
    const openPreview = (base64Data, extension) => {
        setPreviewBase64(base64Data);
        setPreviewExt(extension);
        setShowModalBox(true);
    };

    const handleModalDocShowClose = () => {
        setShowModalBox(false);
        setPreviewBase64("");
        setPreviewExt("");
    };

    const generatePdfUrl = (base64) =>
        `data:application/pdf;base64,${base64}`;

    const generateImageUrl = (base64, ext) =>
        `data:image/${ext};base64,${base64}`;


    const handleClear = () => {
        setAdditionalDocumentsForm([{ caption: "", additionalDocumentUploadFile: "", fileName: "", fileExt: "" }]);
        inputrefs.current['txtCaption_0']?.focus();

    };

    return (
        <div className="card-body">
            <div className="row">

                {additionalDocumentsForm.map((item, index) => (
                    <div className="row w-100 align-items-end" key={index}>

                        <InputBox
                            placeholder="Caption"
                            required
                            label="Caption"
                            inputrefs={inputrefs}
                            id={`txtCaption_${index}`}
                            value={item.caption}
                            maxLength="100"
                            onKeyDown={
                                (e) => {
                                    if (e.key === "Enter") {
                                        e.preventDefault();
                                        inputrefs.current['btn_save']?.focus();
                                    }
                                }
                            }
                            onChange={e =>
                                handleChange(index, "caption", e.target.value)
                            }
                        />

                        <div className="fields col-lg-3 col-md-4 col-sm-6">
                            <label className="form-label">
                                Upload Document <span style={{ color: "red" }}> *</span>
                            </label>

                            <div className="d-flex align-items-center mt-2">
                                <FileUploader
                                    classes="file-uploader flex-grow-1"
                                    types={fileTypes}
                                    handleChange={file =>
                                        handleFileUploadDocuments(file, index)
                                    }
                                >
                                    <FileUploadChild
                                        message={
                                            item.fileName
                                                ? `${item.fileName}.${item.fileExt}`
                                                : ""
                                        }
                                    />
                                </FileUploader>

                                {item.additionalDocumentUploadFile && (
                                    <VisibilityRoundedIcon
                                        className="ms-3"
                                        style={{ cursor: "pointer" }}
                                        onClick={() =>
                                            openPreview(
                                                item.additionalDocumentUploadFile,
                                                item.fileExt
                                            )
                                        }
                                    />
                                )}
                            </div>
                        </div>

                        <div className="col-md-2 d-flex gap-3 align-items-center mb-2 ms-4">
                            {additionalDocumentsForm.length > 1 && (
                                <DeleteRoundedIcon
                                    style={{ cursor: "pointer" }}
                                    onClick={() => deleteDocument(index)}
                                />
                            )}

                            {index === additionalDocumentsForm.length - 1 && (
                                <AddBoxRoundedIcon
                                    style={{ cursor: "pointer" }}
                                    onClick={addNewDocument}
                                />
                            )}
                        </div>
                    </div>
                ))}


                <div className="d-flex justify-content-between align-items-center mt-3">

                    <button type="button" onClick={handleClear} className="btn btn-rounded btn-danger"><span className="text-white me-2"><i className="fa-solid fa-arrow-rotate-left"></i>
                    </span>Reset</button>

                    <FormButton
                        Reset={false}
                        handleButton={() => {
                            handleBack("AccessoryList");
                        }}
                        btn={true}
                        buttonLogo="fa fa-arrow-left"
                        buttonText="Back"
                        id="btnSave"
                        handleSubmit={() => {
                            handleSubmit('', true);
                        }}
                        inputrefs={inputrefs}
                        Export={false}
                        saveicon="fa fa-floppy-disk"
                        savetext="Submit"
                        handleExport={false}
                    />

                </div>




            </div>

            <Dialog
                open={showModalBox}
                onClose={handleModalDocShowClose}
                maxWidth={false}
                sx={{
                    "& .MuiPaper-root": {
                        width: "95vw",
                        maxWidth: "1000px",
                        borderRadius: "8px",
                    },
                }}
            >
                <DialogTitle id="alert-dialog-title" className="py-1 px-2 border-bottom d-flex justify-content-between align-items-center" >
                    <div style={{ fontWeight: 500 }}>Document View </div>
                    <div className="d-flex align-items-center gap-3">
                        <i className="fa-solid fa-xmark" onClick={handleModalDocShowClose} title="Close" style={{ cursor: 'pointer', fontSize: '20px', backgroundColor: 'red', padding: '2px', borderRadius: '5px' }} />
                    </div>
                </DialogTitle>

                <DialogContent style={{ padding: 0 }}>
                    {previewExt === "pdf" ? (
                        <iframe
                            title="PDF Preview"
                            src={generatePdfUrl(previewBase64)}
                            style={{ width: "100%", height: "700px", border: "none" }}
                        />
                    ) : (
                        <img
                            src={generateImageUrl(previewBase64, previewExt)}
                            alt="Preview"
                            style={{
                                width: "100%",
                                maxHeight: "700px",
                                objectFit: "contain",
                            }}
                        />
                    )}
                </DialogContent>
            </Dialog>

        </div>
    );
};

export default AdditionalDocuments;
