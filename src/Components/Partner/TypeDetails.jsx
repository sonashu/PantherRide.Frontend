import React, { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { NotificationSound } from "../../CommonComponents/CommonNotification";
import { convertToNumber } from "../../CommonComponents/CustomHooks";
import { AutoCompleteBoxNew, FormButton, InputBox } from "../../CommonComponents/InputBox";

const TypeDetails = ({
    handleSubmit,
    tyreForm,
    setTyreForm,
    inputrefs,
    formData,
    handleBack
}) => {

    const dispatch = useDispatch();

    const getNextTab = () => {
        if (!formData?.vehicleCategory) return null;

        switch (formData.vehicleCategory) {
            case "Lease to Own (Bank/Finance)":
                return "HypothicationDetails";
            case "Operational Lease":
                return "LeaseDetails";
            case "Owned":
                return "VehicleValidity";
            default:
                return null;
        }
    };


    useEffect(() => {
        inputrefs.current['txtNoofAxles'].focus();
    }, []);

    /* ================= INITIAL FORM ================= */
    const initialForm = {
        noofAxles: "",
        minimumNSD: "",
        tyreSize: "",
        axleWiseTyreDetails: []
    };

    /* ================= REFS ================= */
    const serialInputRefs = useRef({});
    const makeInputRefs = useRef({});

    /* ================= AXLE COUNT CHANGE ================= */
    const handleAxleCountChange = (count) => {
        if (count < 0) return;

        const axles = Array.from({ length: count }).map((_, i) => ({
            axleName: i === 0 ? "Front Axle" : `Rear Axle ${i}`,
            noofTyres: "",
            tyreSize: tyreForm.tyreSize || "",   // ✅ copy parent value
            tyresDetails: []
        }));

        setTyreForm(prev => ({
            ...prev,
            noofAxles: count,
            axleWiseTyreDetails: axles
        }));
    };



    const updateAxleTyreSize = (axleIndex, value) => {
        setTyreForm(prev => {
            const updated = [...prev.axleWiseTyreDetails];
            updated[axleIndex] = {
                ...updated[axleIndex],
                tyreSize: value,
                tyresDetails: updated[axleIndex].tyresDetails.map(td => ({
                    ...td,
                    tyreSize: value
                }))
            };
            return { ...prev, axleWiseTyreDetails: updated };
        });
    };


    const getLabels = (count) => {
        if (count <= 0 || count % 2 !== 0) return [];

        if (count === 2) {
            return ["Left", "Right"];
        }

        const labels = [];
        const perSide = count / 2;

        ["Left", "Right"].forEach(side => {
            for (let i = 0; i < perSide; i++) {
                labels.push(
                    i % 2 === 0
                        ? `${side} L (In)`
                        : `${side} R R (Out)`
                );
            }
        });

        return labels;
    };


    /* ================= UPDATE AXLE TYRE COUNT ================= */
    const updateAxleTyres = (focusKey,axleIndex, value) => {
        if (value % 2 !== 0) {
            console.log(axleIndex)
            NotificationSound("INFO", "Please Enter Only The Even Number", focusKey, inputrefs);
            return;
        }

        setTyreForm(prev => {
            const updated = [...prev.axleWiseTyreDetails];

            updated[axleIndex].noofTyres = value;

            const labels = getLabels(value);

            updated[axleIndex].tyresDetails = Array.from(
                { length: value },
                (_, i) => ({
                    axleName: updated[axleIndex].axleName,
                    typePosition: labels[i],   // 🔥 label instead of Left/Right
                    serialNo: "",
                    make: ""
                })
            );
            return {
                ...prev,
                axleWiseTyreDetails: updated
            };
        });
    };


    /* ================= UPDATE TYRE ================= */
    const updateTyre = (axleIndex, tyreIndex, key, value) => {
        setTyreForm(prev => {
            const updated = [...prev.axleWiseTyreDetails];

            updated[axleIndex].tyresDetails[tyreIndex] = {
                ...updated[axleIndex].tyresDetails[tyreIndex],
                axleName: updated[axleIndex].axleName, // ensure sync
                [key]: value
            };

            return {
                ...prev,
                axleWiseTyreDetails: updated
            };
        });
    };

    useEffect(() => {
        if (!tyreForm.tyreSize) return;

        setTyreForm(prev => ({
            ...prev,
            axleWiseTyreDetails: prev.axleWiseTyreDetails.map(axle => ({
                ...axle,
                tyreSize: axle.tyreSize || prev.tyreSize
            }))
        }));
    }, [tyreForm.tyreSize]);


    /* ================= CLEAR ================= */
    const handleClear = () => {
        setTyreForm(initialForm);
        inputrefs.current['txtNoofAxles']?.focus();
    };

    /* ================= RENDER ================= */
    return (
        <div className="card-body">

            {/* ================= BASIC DETAILS ================= */}
            <div className="row mb-3">
            
                    <InputBox
                    placeholder="No of Axles"
                    required
                        inputrefs={inputrefs}
                        type="text"
                        label="No of Axles"
                    id="txtNoofAxles"
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            inputrefs.current['txtMinimumNSD'].focus()
                        };
                    }}
                        value={tyreForm.noofAxles}
                        onChange={(e) =>
                            handleAxleCountChange(convertToNumber(e.target.value))
                        }
                    />
             

                <InputBox
                    placeholder="Minimum NSD(mm)"
                    label="Minimum NSD(mm)"
                    required
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            inputrefs.current['txtTyreSize'].focus()
                        };
                    }}
                    inputrefs={inputrefs}
                    id="txtMinimumNSD"
                    value={tyreForm.minimumNSD}
                    onChange={(e) =>
                        setTyreForm({ ...tyreForm, minimumNSD: e.target.value })
                    }
                />

                <AutoCompleteBoxNew
                    placeholder="Tyre Size"
                    divclassname="col-md-3"
                    id="txtTyreSize"
                    label="Tyre Size"
                    required={true }
                    inputrefs={inputrefs}
                    value={tyreForm.tyreSize}
                    isLocalOption
                    onKeyDown={e => {
                        if (e.key === 'Enter' && tyreForm.noofAxles > 0) {
                            inputrefs.current[`txtNoofTyres0`]?.focus();
                        } else if (e.key === 'Enter') {
                            e.preventDefault()
                            inputrefs.current['btnSave']?.focus();
                        }
                    }}
                    Options={["205/75R16", "225/70R19.5", "195/65R15", "295/80R22.5"]}
                    onChange={(event, newValue) => {
                        if (event?.type !== "keydown") {
                            setTyreForm({ ...tyreForm, tyreSize: newValue || "" });
                        }
                    }}
                />
            </div>

            {/* ================= AXLE DETAILS ================= */}
            {tyreForm.noofAxles > 0 && (
                <>
                    <h6 className="fw-bold">Axle Wise Tyre Details</h6>

                    <table className="table table-bordered table-sm">
                        <thead>
                            <tr>
                                <th>Axle Name 
                                    <span style={{ color: "red" }}> *</span>
                               </th>
                                <th>No of Tyres  <span style={{ color: "red" }}> *</span> </th>
                                <th>Tyre Size <span style={{ color: "red" }}> *</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            {tyreForm.axleWiseTyreDetails.map((axle, axleIndex) => (
                                <tr key={axleIndex}>
                                    <td>{axle.axleName}</td>
                                    <td>
                                        <InputBox
                                            divclassname="col-md-12 mb-1  col-lg-12"
                                            placeholder="No Of Tyre"
                                            inputrefs={inputrefs}
                                            required
                                            id={`txtNoofTyres${axleIndex}`}
                                            className="form-control form-control-sm"
                                            value={axle.noofTyres}
                                            onKeyDown={e => {
                                                if (e.key === 'Enter') {
                                                    inputrefs.current[`txtTyreSize${axleIndex}`]?.focus();
                                                }
                                            }}
                                            onChange={(e) =>
                                                updateAxleTyres(
                                                    `txtNoofTyres${axleIndex}`,
                                                    axleIndex,
                                                    convertToNumber(e.target.value)
                                                )
                                            }
                                        />
                                    </td>

                                    <td>

                                        <AutoCompleteBoxNew
                                            divclassname="col-md-12 mb-1  col-lg-12"
                                            placeholder="Tyre Size"
                                            label=""
                                            id={`txtTyreSize${axleIndex}`}
                                            required
                                            inputrefs={inputrefs}
                                            value={axle.tyreSize}
                                            isLocalOption
                                            Options={["205/75R16", "225/70R19.5", "195/65R15", "295/80R22.5"]}
                                            onChange={(event, newValue) => {
                                                if (event?.type !== "keydown") {
                                                    updateAxleTyreSize(axleIndex, newValue || "");
                                                }
                                            }}
                                            onKeyDown={e => {
                                                if (e.key === 'Enter' && axle.tyresDetails.length > 0) {
                                                    inputrefs.current[`txtSerialNo${axleIndex}_0`]?.focus();
                                                }
                                            }}
                                        />

                                      
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                  
                    {tyreForm.axleWiseTyreDetails[0].noofTyres && 
                   <>
                    <h6 className="fw-bold mt-3">Tyres Details</h6>

                    <table className="table table-bordered table-sm">
                        <thead>
                            <tr>
                                <th>Type Position<span style={{ color: "red" }}> *</span></th>
                                <th>Serial No<span style={{ color: "red" }}> *</span></th>
                                <th>Make<span style={{ color: "red" }}> *</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            {tyreForm.axleWiseTyreDetails.map((axle, axleIndex) => (
                                <React.Fragment key={axleIndex}>
                                    <tr className="table-secondary">
                                        <td colSpan="3">
                                            <strong>{axle.axleName}</strong>
                                        </td>
                                    </tr>

                                    {axle.tyresDetails.map((tyre, tyreIndex) => (
                                        <tr key={tyreIndex}>
                                            <td>{tyre.typePosition}</td>
                                            <td>
                                                <InputBox
                                                    divclassname="col-md-12 mb-1  col-lg-12"
                                                    required
                                                    inputrefs={inputrefs}
                                                    id={`txtSerialNo${axleIndex}_${tyreIndex}`}
                                                    placeholder="Serial No"
                                                    className="form-control form-control-sm"
                                                    value={tyre.serialNo}
                                                    onKeyDown={e => {
                                                        if (e.key === 'Enter') inputrefs.current[`txtMake${axleIndex}_${tyreIndex}`]?.focus();
                                                    }}
                                                    onChange={(e) =>
                                                        updateTyre(
                                                            axleIndex,
                                                            tyreIndex,
                                                            "serialNo",
                                                            e.target.value
                                                        )
                                                    }
                                                />
                                            </td>
                                            <td>
                                                <AutoCompleteBoxNew
                                                    required
                                                    divclassname="col-md-12 mb-1 col-lg-12"
                                                    id={`txtMake${axleIndex}_${tyreIndex}`}
                                                    inputrefs={inputrefs}
                                                    placeholder="Make"
                                                    value={tyre.make}
                                                    onKeyDown={e => {
                                                        if (e.key === 'Enter') {
                                                            e.preventDefault();
                                                            const nextTyreIndex = tyreIndex + 1;

                                                            if (inputrefs.current[`txtSerialNo${axleIndex}_${nextTyreIndex}`]) {
                                                                inputrefs.current[`txtSerialNo${axleIndex}_${nextTyreIndex}`].focus();
                                                            } else if (inputrefs.current[`txtNoofTyres${axleIndex + 1}`]) {
                                                                inputrefs.current[`txtNoofTyres${axleIndex + 1}`].focus();
                                                            } else {
                                                                inputrefs.current['btnSave']?.focus();
                                                            }
                                                        }
                                                    }}
                                                    onChange={(event, newValue) => {
                                                        if (event?.type !== "keydown") {
                                                            updateTyre(
                                                                axleIndex,
                                                                tyreIndex,
                                                                "make",
                                                                newValue || ""
                                                            );
                                                        }
                                                    }}
                                                    autocompleteType="GetVehicleMake"
                                                />

                                            </td>
                                        </tr>
                                    ))}
                                </React.Fragment>
                            ))}
                        </tbody>
                        </table>
            </>
                    }
                </>
            )}

            {/* ================= ACTION BUTTONS ================= */}
            <div className="d-flex justify-content-between align-items-center mt-3">

                <button type="button" onClick={handleClear} className="btn btn-rounded btn-danger"><span className="text-white me-2"><i className="fa-solid fa-arrow-rotate-left"></i>
                </span>Reset</button>


                <FormButton
                    Reset={false}
                    handleButton={() => {
                        const nextTab = getNextTab();
                        if (nextTab) {
                            handleBack(nextTab);
                        }
                    }}
                    btn={true}
                    buttonLogo="fa fa-arrow-left"
                    buttonText="Back"
                    id="btnSave"
                    handleSubmit={() => {
                        handleSubmit("BatteryDetail");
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

export default TypeDetails;
