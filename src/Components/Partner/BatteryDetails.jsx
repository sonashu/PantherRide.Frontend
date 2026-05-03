import { useEffect } from "react";
import { AutoCompleteBoxNew, FormButton, InputBox} from "../../CommonComponents/InputBox";
;

const BatteryDetails = ({
    handleSubmit,
    batteryDetailsForm,
    setBatteryDetailsForm,
    inputrefs,
    formData,
    setFormData,
    handleBack
}) => {

 

    useEffect(() => {
        inputrefs.current['txtNumberofBatteries']?.focus();
    }, []);

    const handleClear = () => {
        setFormData({ ...formData, numberOfBatteries: '' });
        setBatteryDetailsForm([{ batteryLocation: '', serialNo: '', make: '' }]);
        inputrefs.current['txtNumberofBatteries']?.focus();
    };

    const handleBatteryCountChange = (value) => {
        const count = Number(value) || 0;
        const updatedBatteries = Array.from({ length: count }, (_, index) => ({
            batteryLocation: batteryDetailsForm[index]?.batteryLocation || '',
            serialNo: batteryDetailsForm[index]?.serialNo || '',
            make: batteryDetailsForm[index]?.make || ''
        }));

        setFormData({ ...formData, numberOfBatteries: value });
        setBatteryDetailsForm(updatedBatteries);
    };

    return (
        <>
            <div className='card-body'>
                {/* Number of Batteries */}
                <div className='row'>
                    <InputBox
                        label='Number of Batteries'
                        placeholder='Number of Batteries'
                        inputrefs={inputrefs}
                        id='txtNumberofBatteries'
                        value={formData.numberOfBatteries}
                        maxLength='2'
                        onFocus={(e) => e.target.select()}
                        onChange={(e) => handleBatteryCountChange(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && Number(formData.numberOfBatteries) >= 1) {
                                inputrefs.current[`txtBatteryLocation0`]?.focus();
                            }
                        }}
                        required
                    />
                </div>

                {/* Battery Table */}
                {Number(formData.numberOfBatteries) >= 1 && (
                    <div className='row mb-2 mt-2'>
                        <div className="panel panel-primary">
                            <div
                                className="panel-heading py-1 px-2"
                                style={{
                                    fontSize: '13px',
                                    fontWeight: '600',
                                    backgroundColor: 'var(--purple)',
                                    color: 'white'
                                }}
                            >
                                Batteries Detail
                            </div>

                            <div
                                className="panel-body pb-1 px-2 pt-1"
                                style={{ border: '1px solid var(--purple)' }}
                            >
                                <div className="table-responsive">
                                    <table className="table border mb-0 table-bordered">
                                        <thead>
                                            <tr className='light-bg'>
                                                <th>Battery Location  <span style={{ color: "red" }}> *</span></th>
                                                <th>Serial No  <span style={{ color: "red" }}> *</span></th>
                                                <th>Make  <span style={{ color: "red" }}> *</span></th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {batteryDetailsForm.map((item, index) => (
                                                <tr className="TableTrhover" key={index}>
                                                    <td className='p-1'>
                                                        <InputBox
                                                            divclassname="col-md-3 mb-1  col-lg-12"
                                                            id={`txtBatteryLocation${index}`}
                                                            inputrefs={inputrefs}
                                                            placeholder='Battery Location'
                                                            className='form-control w-100'
                                                            value={item.batteryLocation}
                                                          
                                                            maxLength='20'
                                                            onChange={(e) => {
                                                                const list = [...batteryDetailsForm];
                                                                list[index].batteryLocation = e.target.value;
                                                                setBatteryDetailsForm(list);
                                                            }}
                                                            onKeyDown={(e) => {
                                                                if (e.key === 'Enter') {
                                                                    inputrefs.current[`txtSerialNo${index}`]?.focus();
                                                                }
                                                            }}
                                                            onFocus={(e) => e.target.select()}
                                                            required
                                                        />
                                                    </td>
                                                    <td className='p-1'>
                                                        <InputBox
                                                            divclassname="col-md-3 mb-1  col-lg-12"
                                                            inputrefs={inputrefs}
                                                            id={`txtSerialNo${index}` }
                                                            placeholder='Serial No'
                                                            className='form-control w-100'
                                                            value={item.serialNo}
                                                         
                                                            maxLength='20'
                                                            onChange={(e) => {
                                                                const list = [...batteryDetailsForm];
                                                                list[index].serialNo = e.target.value;
                                                                setBatteryDetailsForm(list);
                                                            }}
                                                            onKeyDown={(e) => {
                                                                if (e.key === 'Enter') {
                                                                    inputrefs.current[`txtMake${index}`]?.focus();
                                                                }
                                                            }}
                                                            onFocus={(e) => e.target.select()}
                                                            required
                                                        />
                                                    </td>
                                                    <td className='p-1'>
                                                        <AutoCompleteBoxNew
                                                            divclassname="col-md-3 mb-1  col-lg-12"
                                                            id={`txtMake${index}`}
                                                            inputrefs={inputrefs}
                                                            placeholder='Make'
                                                           
                                                            value={item.make}
                                                            maxLength='20'
                                                            onChange={(event, newValue) => {
                                                                if (event?.type !== "keydown") {
                                                                    const list = [...batteryDetailsForm];
                                                                    list[index].make = newValue || '';
                                                                    setBatteryDetailsForm(list);
                                                                }
                                                            }}
                                                            onKeyDown={(e) => {
                                                                if (e.key === 'Enter' || (e.key === 'Tab' && !e.shiftKey)) {
                                                                    e.preventDefault();
                                                                    const nextIndex = index + 1;

                                                                    if (inputrefs.current[`txtBatteryLocation${nextIndex}`]) {
                                                                        inputrefs.current[`txtBatteryLocation${nextIndex}`].focus();
                                                                    } else {
                                                                        inputrefs.current['btnSave']?.focus();
                                                                    }
                                                                }
                                                            }}
                                                            onFocus={(e) => e.target.select()}
                                                            required
                                                            autocompleteType="GetVehicleMake"
                                                        />

                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Buttons */}
                <div className="d-flex justify-content-between align-items-center mt-3">

                    <button type="button" onClick={handleClear} className="btn btn-rounded btn-danger"><span className="text-white me-2"><i className="fa-solid fa-arrow-rotate-left"></i>
                    </span>Reset</button>

                    <FormButton
                        Reset={false}
                        handleButton={() => {
                            handleBack("TyresDetails");
                        }}
                        btn={true}
                        buttonLogo="fa fa-arrow-left"
                        buttonText="Back"
                        id="btnSave"
                        handleSubmit={() => {
                            handleSubmit("AccessoryList");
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
    );
};

export default BatteryDetails;
