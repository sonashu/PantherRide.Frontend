import { useEffect } from "react";
import { DateBox, InputBox, SelectInputBox, FormButton} from "../../CommonComponents/InputBox";
import { FindTranslatedKey, convertToNumber, handleDateChange } from "../../CommonComponents/CustomHooks";

const HypothicationDetails = ({ hypotheticalForm, setHypotheticalForm, inputrefs, handleSubmit, handleBack }) => {


    useEffect(() => {
        inputrefs.current['txtLoanNo'].focus();
    }, [])

    const initialForm = {
        loanNo: "",
        issuingBank: "",
        downPayment: "",
        loanAmount: "",
        interestRate: "",
        emiAmount: "",
        noOfEmi: "",
        emiStartDate: "",
        emiEndDate: "",
        balloonPayment: "",
    }

    const handleClear = () => {
        setHypotheticalForm(initialForm);
        inputrefs.current['txtLoanNo']?.focus();
    };

    return (
        <>


            <div className='card-body '>
                <div className='row'>

                    <InputBox
                        label="Loan No."
                        placeholder="Loan No."
                        required
                        inputrefs={inputrefs}
                        id="txtLoanNo"
                        value={hypotheticalForm.loanNo}
                        maxLength="50"
                        onChange={(e) =>
                            setHypotheticalForm({ ...hypotheticalForm, loanNo: convertToNumber(e.target.value) })
                        }
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtIssuingBank'].focus();
                            }
                        }}
                    />
                    <SelectInputBox
                        placeholder="Issuing Bank"
                        label="Issuing Bank"
                        required
                        inputrefs={inputrefs}
                        id="txtIssuingBank"
                        value={hypotheticalForm.issuingBank}
                        onChange={(e) =>
                            setHypotheticalForm({ ...hypotheticalForm, issuingBank: e.target.value })
                        }
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtDownPayment'].focus();
                            }
                        }}
                    >
                        <option value=''>{`- ${FindTranslatedKey('Select')} -`}</option>
                        <option value="HDFC">HDFC</option>
                        <option value="ICICI">ICICI</option>
                        <option value="SBI">SBI</option>
                    </SelectInputBox>

                    <InputBox
                        label="Down Payment"
                        placeholder="Down Payment"
                        required
                        inputrefs={inputrefs}
                        id="txtDownPayment"
                        value={hypotheticalForm.downPayment}
                        onChange={(e) =>
                            setHypotheticalForm({ ...hypotheticalForm, downPayment: convertToNumber(e.target.value) })
                        }
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtLoanAmount'].focus();
                            }
                        }}
                    />
                    <InputBox
                        label="Loan Amount"
                        required
                        placeholder="Loan Amount"
                        inputrefs={inputrefs}
                        id="txtLoanAmount"
                        value={hypotheticalForm.loanAmount}
                        onChange={(e) =>
                            setHypotheticalForm({ ...hypotheticalForm, loanAmount: convertToNumber(e.target.value) })
                        }
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtInterestRate'].focus();
                            }
                        }}
                    />
                    <InputBox
                        label="Interest Rate (%)"
                        placeholder="Interest Rate"
                        required
                        inputrefs={inputrefs}
                        id="txtInterestRate"
                        value={hypotheticalForm.interestRate}
                        onChange={(e) =>
                            setHypotheticalForm({ ...hypotheticalForm, interestRate: convertToNumber(e.target.value) })
                        }
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtEMIAmount'].focus();
                            }
                        }}
                    />

                    <InputBox
                        label="EMI Amount"
                        placeholder="EMI Amount"
                        required
                        inputrefs={inputrefs}
                        id="txtEMIAmount"
                        value={hypotheticalForm.emiAmount}
                        onChange={(e) =>
                            setHypotheticalForm({ ...hypotheticalForm, emiAmount: convertToNumber(e.target.value) })
                        }
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtNoOfEMI'].focus();
                            }
                        }}
                    />
                    <InputBox
                        label="No of EMI"
                        required
                        placeholder="No of EMI"
                        inputrefs={inputrefs}
                        id="txtNoOfEMI"
                        value={hypotheticalForm.noOfEmi}
                        onChange={(e) =>
                            setHypotheticalForm({ ...hypotheticalForm, noOfEmi: convertToNumber(e.target.value) })
                        }
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtEMIStartDate'].focus();
                            }
                        }}
                    />
                    <DateBox
                        inputrefs={inputrefs}
                        required
                        label="EMI Start Date"
                        placeholder="EMI Start Date"
                        id="txtEMIStartDate"
                        selected={hypotheticalForm.emiStartDate}
                        onChange={(e) =>
                            handleDateChange(e, setHypotheticalForm, hypotheticalForm, 'emiStartDate')
                        }
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtEMIEndDate'].focus();
                            }
                        }}
                    />
                    <DateBox
                        inputrefs={inputrefs}
                        label="EMI End Date"
                        placeholder="EMI End Date"
                        id="txtEMIEndDate"
                        required
                        selected={hypotheticalForm.emiEndDate}
                        onChange={(e) =>
                            handleDateChange(e, setHypotheticalForm, hypotheticalForm, 'emiEndDate')
                        }
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtBalloonPayment'].focus();
                            }
                        }}
                    />
                    <InputBox
                        label="Balloon Payment (if Any)"
                        placeholder="Balloon Payment"
                        inputrefs={inputrefs}
                        id="txtBalloonPayment"
                        value={hypotheticalForm.balloonPayment}
                        onChange={(e) =>
                            setHypotheticalForm({ ...hypotheticalForm, balloonPayment: convertToNumber(e.target.value) })
                        }
                        onKeyDown={(e) => {
                            if (hypotheticalForm.balloonPayment) {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    inputrefs.current['btnSave'].focus();
                                }
                            }
                        }}
                    />

                </div>

                <div className="d-flex justify-content-between align-items-center mt-3">

                    <button type="button" onClick={handleClear} className="btn btn-rounded btn-danger"><span className="text-white me-2"><i className="fa-solid fa-arrow-rotate-left"></i>
                    </span>Reset</button>

                    <FormButton
                        Reset={false}
                        handleButton={() => {
                            handleBack("VehicleValidity");
                        }}
                        btn={true}
                        buttonLogo="fa fa-arrow-left"
                        buttonText="Back"
                        id="btnSave"
                        handleSubmit={() => {
                            handleSubmit("TyresDetails");
                        }}
                        inputrefs={inputrefs}
                        Export={false}
                        saveicon="fa fa-arrow-right"
                        savetext="Next"
                        handleExport={false}
                    />

                </div>


            </div>




        </>
    )
}

export default HypothicationDetails;