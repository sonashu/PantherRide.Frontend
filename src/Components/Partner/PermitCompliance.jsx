import { useEffect } from "react";
import { handleDateChange } from "../../CommonComponents/CustomHooks";
import { DateBox, FormButton, InputBox, Switch } from "../../CommonComponents/InputBox";


const PermitCompliance = ({ handleSubmit, permitForm, setPermitForm, inputrefs }) => {

    const initialForm = {
        nationalPermit: false,
        permitNumber: "",
        permitExpiryDate: "",
        roadTaxPaidTill: ""
    }



    useEffect(() => {
        inputrefs.current['txtNationalPermit'].focus();
    }, [])

    const handleClear = () => {
        setPermitForm(initialForm);
        inputrefs.current['txtNationalPermit']?.focus();
    };
    return (
        <>


            <div className='card-body '>
                <div className='row'>

                    <Switch
                        label='National Permit'
                        inputrefs={inputrefs}
                        id='txtNationalPermit'
                        checked={permitForm.nationalPermit}
                        onChange={(e) => setPermitForm({ ...permitForm, nationalPermit: e.target.checked })}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') { inputrefs.current['txtPermitNumber'].focus() };
                        }}
                    />
                    <InputBox
                        label='Permit Number'
                        placeholder='Permit Number'
                        required={permitForm.nationalPermit?true : false}
                        inputrefs={inputrefs}
                        id='txtPermitNumber'
                        value={permitForm.permitNumber}
                        maxLength='50'
                        onChange={(e) => {
                            setPermitForm({ ...permitForm, permitNumber: e.target.value })
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtPermitExpiryDate'].focus();
                            }
                        }}
                    />
                    <DateBox
                        inputrefs={inputrefs}
                        label="Permit Expiry Date"
                        required={permitForm.nationalPermit ? true : false}
                        placeholder="Permit Expiry Date"
                        id='txtPermitExpiryDate'
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtRoadTaxPaidTill'].focus()
                            };
                        }}
                        selected={permitForm.permitExpiryDate}
                        onChange={(e) => handleDateChange(e, setPermitForm, permitForm, 'permitExpiryDate')}
                    />

                    <DateBox
                        inputrefs={inputrefs}
                        required={permitForm.nationalPermit ? true : false}
                        label="Road Tax Paid Till"
                        placeholder="Road Tax Paid Till"
                        id='txtRoadTaxPaidTill'
                        onKeyDown={(e) => {

                            if (e.key === 'Enter') {
                                e.preventDefault();
                                inputrefs.current['btnSave']?.focus();
                            }
                        }
                        }
                        selected={permitForm.roadTaxPaidTill}
                        onChange={(e) => handleDateChange(e, setPermitForm, permitForm, 'roadTaxPaidTill')}
                    />

                </div>



                <div className="d-flex justify-content-between align-items-center mt-3">

                    <button type="button" onClick={handleClear} className="btn btn-rounded btn-danger"><span className="text-white me-2"><i className="fa-solid fa-arrow-rotate-left"></i>
                    </span>Reset</button>


                    <FormButton
                        Reset={false}
                        id="btnSave"
                        handleSubmit={() => {
                            handleSubmit("VehicleValidity")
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

export default PermitCompliance;