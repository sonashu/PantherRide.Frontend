import { useEffect } from "react";
import { DateBox, InputBox, SelectInputBox, FormButton, AutoCompleteBoxNew } from "../../CommonComponents/InputBox";
import { handleDateChange, convertToNumber, FindTranslatedKey } from "../../CommonComponents/CustomHooks";


const LeaseDetails = ({ handleSubmit, leaseDetailsForm, setLeaseDetailsForm, inputrefs, handleBack }) => {

    const initialForm = {
        vendor: "",
        leaseDateStart: "",
        leaseTensure: "",
        leaseEndDate: "",
        monthlyRent: "",
        vat: "",
        monthlyRentVAT: "",
        contractReferenceNumber:""

    }
    useEffect(() => {
        inputrefs.current['txtVendor'].focus();
    }, [])

    const handleClear = () => {
        setLeaseDetailsForm(initialForm);
        inputrefs.current['txtVendor']?.focus();
    };
  
    return (
        <>


            <div className='card-body '>
                <div className='row'>

                    {/*<SelectInputBox*/}
                    {/*    label="Vendor"*/}
                    {/*    placeholder="Vendor"*/}
                    {/*    required*/}
                    {/*    inputrefs={inputrefs}*/}
                    {/*    id="txtVendor"*/}
                    {/*    value={leaseDetailsForm.vendor}*/}
                    {/*    onChange={(e) =>*/}
                    {/*        setLeaseDetailsForm({ ...leaseDetailsForm, vendor: e.target.value })*/}
                    {/*    }*/}
                    {/*    onKeyDown={(e) => {*/}
                    {/*        if (e.key === 'Enter') {*/}
                    {/*            inputrefs.current['txtLeaseDateStart'].focus();*/}
                    {/*        }*/}
                    {/*    }}*/}
                    {/*>*/}
                    {/*    <option value=''>{`- ${FindTranslatedKey('Select')} -`}</option>*/}
                    {/*    <option value="Vendor1">Vendor 1</option>*/}
                    {/*    <option value="Vendor2">Vendor 2</option>*/}
                    {/*</SelectInputBox>*/}
                    <AutoCompleteBoxNew
                        divclassname='col-md-2 col-sm-6 mb-2'
                        label='Vendor'
                        placeholder='Vendor'
                        inputrefs={inputrefs}
                        id='txtVendor'
                        value={leaseDetailsForm.vendor}
                        maxLength='50'
                        onChange={
                            (event, newInputValue) => {
                                newInputValue = newInputValue || '';
                                if (event.type !== 'keydown') {
                                    setLeaseDetailsForm({ ...leaseDetailsForm, vendor: newInputValue })
                                }
                            }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtLeaseDateStart'].focus();
                            }
                        }}
                        autocompleteType='GetVendor'
                        required
                    />

                    <DateBox
                        inputrefs={inputrefs}
                        label="Lease Start Date"
                        required
                        placeholder="Lease Start Date"
                        id="txtLeaseDateStart"
                        selected={leaseDetailsForm.leaseDateStart }
                        onChange={(e) =>
                            handleDateChange(e, setLeaseDetailsForm, leaseDetailsForm, 'leaseDateStart')
                        }
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtLeaseTensure'].focus();
                            }
                        }}
                    />

                    <InputBox
                        label="Lease Tenure (Months)"
                        placeholder="Lease Tenure"
                        inputrefs={inputrefs}
                        required
                        id="txtLeaseTensure"
                        value={leaseDetailsForm.leaseTensure}
                        onChange={(e) =>
                            setLeaseDetailsForm({ ...leaseDetailsForm, leaseTensure: convertToNumber( e.target.value) })
                        }
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtLeaseEndDate'].focus();
                            }
                        }}
                    />
                    <DateBox
                        inputrefs={inputrefs}
                        required
                        label="Lease End Date"
                        placeholder="Lease End Date"
                        id="txtLeaseEndDate"
                        selected={leaseDetailsForm.leaseEndDate }
                        onChange={(e) =>
                            handleDateChange(e, setLeaseDetailsForm, leaseDetailsForm, 'leaseEndDate')
                        }
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtMonthlyRent'].focus();
                            }
                        }}
                    />
                    <InputBox
                        label="Monthly Rent"
                        placeholder="Monthly Rent"
                        required
                        inputrefs={inputrefs}
                        id="txtMonthlyRent"
                        value={leaseDetailsForm.monthlyRent}
                        onChange={(e) =>
                            setLeaseDetailsForm({ ...leaseDetailsForm, monthlyRent: convertToNumber( e.target.value) })
                        }
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtVAT'].focus();
                            }
                        }}
                    />
                    <InputBox
                        label="VAT %"
                        placeholder="VAT %"
                        required
                        inputrefs={inputrefs}
                        id="txtVAT"
                        value={leaseDetailsForm.vat}
                        onChange={(e) =>
                            setLeaseDetailsForm({ ...leaseDetailsForm, vat: convertToNumber( e.target.value) })
                        }
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtMonthlyRentVAT'].focus();
                            }
                        }}
                    />
                    <InputBox
                        label="Monthly Rent (VAT Inclusive)"
                        placeholder="Monthly Rent (VAT Inclusive)"
                        required
                        inputrefs={inputrefs}
                        id="txtMonthlyRentVAT"
                        value={leaseDetailsForm.monthlyRentVAT}
                        onChange={(e) =>
                            setLeaseDetailsForm({ ...leaseDetailsForm, monthlyRentVAT: convertToNumber( e.target.value) })
                        }
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtContractReferenceNumber'].focus();
                            }
                        }}
                    />
                    <InputBox
                        label="Contract Reference Number"
                        required
                        placeholder="Contract Reference Number"
                        inputrefs={inputrefs}
                        id="txtContractReferenceNumber"
                        value={leaseDetailsForm.contractReferenceNumber}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                inputrefs.current['btnSave'].focus();
                            }
                        }}
                        onChange={(e) =>
                            setLeaseDetailsForm({ ...leaseDetailsForm, contractReferenceNumber: convertToNumber( e.target.value )})
                        }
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

export default LeaseDetails;