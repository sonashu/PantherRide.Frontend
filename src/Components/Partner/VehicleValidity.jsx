import { useEffect, useCallback } from "react";
import {
    DateBox,
    InputBox,
    FormButton,
} from "../../CommonComponents/InputBox";
import { FileUploadChild } from "../../CommonComponents/CustomHooks";
import { FileUploader } from "react-drag-drop-files";





const FILE_TYPES = ["jpg", "jpeg", "png", "pdf"];


const VehicleValidity = ({
    formData,
    inputrefs,
    vehicleDocuments, setVehicleDocuments,
    handleSubmit,
    handleGetDocName,
    handleBack
}) => {


    useEffect(() => {
        if (vehicleDocuments?.length > 0) {
            requestAnimationFrame(() => {
                const firstDoc = vehicleDocuments[0];
                if (firstDoc?.documentType) {
                    inputrefs.current[`txtDocumentNumber ${firstDoc.documentType}`]?.focus();
                } 
            });
        }
    }, []);


    const onHandleChange = useCallback((index, field, value) => {
        setVehicleDocuments((prev) => {
            const updated = [...prev];
            updated[index] = { ...updated[index], [field]: value };
            console.log(updated);
            return updated;
        });
    }, []);



    const fileToBase64 = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file); // reads file as base64
            reader.onload = () => resolve(reader.result.split(',')[1]); // remove data:mime/type;base64,
            reader.onerror = error => reject(error);
        });
    };


    const handleFileUploader = async (
        file,
        allowedTypes,
        setDocuments,
        index
    ) => {
        if (!file) return;

        const fileExt = file.name.split(".").pop().toLowerCase();
        if (!allowedTypes.map(t => t.toLowerCase()).includes(fileExt)) {
            alert("Invalid file type selected");
            return;
        }

        const fileName = file.name.substring(0, file.name.lastIndexOf("."));

        // Convert file to base64
        const base64String = await fileToBase64(file);

        setDocuments(prev => {
            const updated = [...prev];
            updated[index] = {
                ...updated[index],
                uploadFile: base64String,
                fileName: fileName,
                fileExt: fileExt,
            };
            return updated;
        });
    };




    const handleEnter = (e, index, fieldId) => {
        if (e.key !== "Enter") return;
        e.preventDefault();

        const focusIfEnabled = (refKey) => {
            const el = inputrefs.current[refKey];
            if (el && !el.disabled) {
                el.focus();
                return true;
            }
            return false;
        };

        // ---------- DOCUMENT NO ----------
        if (fieldId === "DocumentNo") {
            focusIfEnabled(`txtIssueDate${index}`) ||
                focusIfEnabled(`txtExpiryDate${index}`) ||
                focusIfEnabled(`txtDocumentNo${index + 1}`) ||
                focusIfEnabled(`txtIssueDate${index + 1}`) ||
                focusIfEnabled(`txtExpiryDate${index + 1}`) ||
                inputrefs.current["btnSave"]?.focus();
            return;
        }

        // ---------- ISSUE DATE ----------
        if (fieldId === "IssueDate") {
            focusIfEnabled(`txtExpiryDate${index}`) ||
                focusIfEnabled(`txtDocumentNo${index + 1}`) ||
                focusIfEnabled(`txtIssueDate${index + 1}`) ||
                focusIfEnabled(`txtExpiryDate${index + 1}`) ||
                inputrefs.current["btnSave"]?.focus();
            return;
        }

        // ---------- EXPIRY DATE ----------
        if (fieldId === "ExpiryDate") {
            focusIfEnabled(`txtDocumentNo${index + 1}`) ||
                focusIfEnabled(`txtIssueDate${index + 1}`) ||
                focusIfEnabled(`txtExpiryDate${index + 1}`) ||
                inputrefs.current["btnSave"]?.focus();
            return;
        }

        // ---------- UPLOAD (optional safety) ----------
        if (fieldId === "Upload") {
            focusIfEnabled(`txtDocumentNo${index + 1}`) ||
                focusIfEnabled(`txtIssueDate${index + 1}`) ||
                focusIfEnabled(`txtExpiryDate${index + 1}`) ||
                inputrefs.current["btnSave"]?.focus();
        }
    };




    const getNextTab = () => {
        if (!formData?.vehicleCategory) return null;

        switch (formData.vehicleCategory) {
            case "Lease to Own (Bank/Finance)":
                return "HypothicationDetails";
            case "Operational Lease":
                return "LeaseDetails";
            case "Owned":
                return "TyresDetails";
            default:
                return null;
        }
    };


    const handleClear = async () => {
        await handleGetDocName();

        requestAnimationFrame(() => {
            const firstDoc = vehicleDocuments?.[0];
            if (firstDoc?.documentType) {
                inputrefs.current[
                    `txtDocumentNumber ${firstDoc.documentType}`
                ]?.focus();
            }
        });
    };


    return (
        <div className="card-body">
            <div className="table-responsive">
                <table className="table table-bordered table-hover align-middle text-center">
                    <thead className="table-light">
                        <tr>
                            <th>Document Type</th>
                            <th>Number</th>
                            <th>Issue Date</th>
                            <th>Expiry Date</th>

                            <th>Document Upload<span title={`types: ${FILE_TYPES?.join()}`} className="file-types text-info">{FILE_TYPES?.join()}</span></th>
                        </tr>
                    </thead>

                    <tbody>
                        {vehicleDocuments.map((doc, index) => (
                            <tr key={index}>
                                <td className="text-start fw-medium">
                                    {doc.documentType} {(doc.isRequired === 'True' || doc.isRequired === true || doc.isRequired === 'true') ? (
                                        <span style={{ color: "red" }}> *</span>
                                    ) : null}
                                </td>

                                <td>
                                    <InputBox
                                        type="text"
                                        placeholder="Document Number"
                                        disabled={(doc.isDocumentNoRequired === 'False' || doc.isDocumentNoRequired === false || doc.isDocumentNoRequired === 'false')}
                                        divclassname="w-100"
                                        id={`txtDocumentNumber ${doc.documentType}`}
                                        inputrefs={inputrefs}
                                        value={doc.documentNumber}
                                        onChange={(e) =>
                                            onHandleChange(index, "documentNumber", e.target.value)
                                        
                                        }
                                        onKeyDown={(e) => handleEnter(e, index, "DocumentNo")}
                                    />
                                </td>

                                <td>
                                    <DateBox
                                        required={(doc.isRequired === 'True' || doc.isRequired === true || doc.isRequired === 'true')}
                                        id={`txtIssueDate${index}`}
                                        inputrefs={inputrefs}
                                        divclassname="w-100"
                                        placeholder="Document Issue Date"
                                        selected={doc.issueDate}
                                        onChange={(date) => {

                                            let dateArr = (date?.toString() || '').split(' ');
                                            if (dateArr.length >= 4) {
                                                dateArr = `${dateArr[2]}-${dateArr[1]}-${dateArr[3]}`;
                                                onHandleChange(index, "issueDate", dateArr)
                                            } else {
                                                onHandleChange(index, "issueDate", '')
                                            }


                                        }
                                        }
                                        onKeyDown={(e) => handleEnter(e, index, "IssueDate")}
                                    />
                                </td>

                                <td>
                                    <DateBox
                                        required={doc.isRequired}
                                        id={`txtExpiryDate${index}`}
                                        disabled={(doc.isExpiryDateRequired === 'False' || doc.isExpiryDateRequired === false || doc.isExpiryDateRequired === 'false')}
                                        inputrefs={inputrefs}
                                        placeholder="Document Expiry Date"
                                        divclassname="w-100"
                                        selected={doc.expiryDate}
                                        onChange={(date) => {

                                            let dateArr = (date?.toString() || '').split(' ');
                                            if (dateArr.length >= 4) {
                                                dateArr = `${dateArr[2]}-${dateArr[1]}-${dateArr[3]}`;
                                                onHandleChange(index, "expiryDate", dateArr)
                                            } else {
                                                onHandleChange(index, "expiryDate", '')
                                            }


                                        }
                                        }
                                        onKeyDown={(e) => handleEnter(e, index, "ExpiryDate")}
                                    />
                                </td>




                                <td>
                                    <div
                                        tabIndex={0}
                                        ref={(el) => (inputrefs.current[`txtUpload${index}`] = el)}
                                        onKeyDown={(e) => handleEnter(e, index, "Upload")}
                                    >
                                        <FileUploader
                                            classes="file-uploader w-100"
                                            key={index}
                                            types={FILE_TYPES}
                                            handleChange={(file) =>
                                                handleFileUploader(
                                                    file,
                                                    FILE_TYPES,
                                                    setVehicleDocuments,
                                                    index
                                                )

                                            }
                                        >
                                            <FileUploadChild
                                                message={
                                                    doc.fileName
                                                        ? `${doc.fileName}.${doc.fileExt}`
                                                        : ""
                                                }

                                            />
                                        </FileUploader>
                                    </div>
                                </td>

                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="d-flex justify-content-between align-items-center mt-3">

                <button type="button" onClick={handleClear} className="btn btn-rounded btn-danger"><span className="text-white me-2"><i className="fa-solid fa-arrow-rotate-left"></i>
                </span>Reset</button>


                <FormButton
                    Reset={false}
                    handleButton={() => {
                        const nextTab = getNextTab();
                        if (nextTab) {
                            handleBack("PermitCompliance");
                        }
                    }}
                    btn={true}
                    buttonLogo="fa fa-arrow-left"
                    buttonText="Back"
                    id="btnSave"
                    handleSubmit={() => {
                        const nextTab = getNextTab();
                        if (nextTab) {
                            handleSubmit(nextTab);
                        }
                    }}
                    inputrefs={inputrefs}
                    Export={false}
                    saveicon="fa fa-arrow-right"
                    savetext="Next"
                    handleExport={false}
                />
            </div>



        </div>

    );
};

export default VehicleValidity;
