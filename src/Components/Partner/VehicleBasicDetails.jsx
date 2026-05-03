import { useEffect } from "react";
import { DateBox, FormButton, InputBox, SelectInputBox, Switch } from "../../CommonComponents/InputBox";
import { DropDownData, FindTranslatedKey, convertToNumber, handleDateChange, setFocus } from "../../CommonComponents/CustomHooks";


const VehicleBasicDetails = ({ formData, setFormData, inputrefs, handleSubmit }) => {
    let GetMakeModelType = DropDownData("GetModel","make");
    let GetVehicleType = DropDownData("GetVehicleType");
    let GetBodyType = DropDownData("GetBodyType");
    let GetFuelType = DropDownData("GetFuelType");
    let GetOwnershipType = DropDownData("GetOwnershipType");
    let GetGPSProviderType = DropDownData("GetGPSProvider");
    let GetGPSDeviceIDType = DropDownData("GetGPSDeviceID");
    let GetModelNumber = DropDownData("GetModelNumber", formData.make);
    useEffect(() => {
        inputrefs.current['txtVehicleCategory'].focus();
    }, [])

    const handleReset = () => {
        setFormData({
            vehicleCategory: '',
            vehicleOwnerName: '',
            vehicleNumber: '',
            vehicleType: '',
            make: '',
            vehicleModel: '',
            bodyType: '',
            chassisNumber: '',
            engineNumber: '',
            color: '',
            purchaseDate: '',
            purchaseValue: '',
            currentValue: '',
            fuelType: '',
            seatingCapacity: '',
            fuelEfficiency: '',
            loadCapacityInTons: '',
            fuelTankCapacity: '',
            fastTagNo: '',
            FuelCardNo: '',
            isgps: false,
            gpsDeviceId: '',
            gpsProvider: '',
            numberOfBatteries: ''
        });
        inputrefs.current['txtVehicleCategory']?.focus();
    }

    const fuelTankCapacityLabel = (fuelType) => {
        switch (fuelType) {
            case '3':
                return '[Litre]';
            case '4':
                return '[Litre]';
            case '1':
                return '[Kg]';
            default:
                return '';

        }
    }


    return (
        <>

            <div className='card-body '>
                <div className='row'>

                    <SelectInputBox
                        label='Vehicle Category'
                        inputrefs={inputrefs}
                        id='txtVehicleCategory'
                        required={true}
                        value={formData.vehicleCategory}
                        onChange={(e) => setFormData({
                            ...formData, vehicleCategory: e.target.value, vehicleOwnerName: '', make: '', vehicleModel: '',
                            fuelType: '',
                            seatingCapacity: '',
                            fuelEfficiency: '',
                            capacityInTon: '',
                        })}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') { inputrefs.current['txtVehicleOwnerName'].focus() };
                        }}

                    >
                        <option value=''> - Select - </option>
                        {GetOwnershipType?.data?.dataList?.map((item, index) => (
                            <option key={item.code + index} value={item.code}>
                                {FindTranslatedKey(item.name)}
                            </option>
                        ))}


                    </SelectInputBox>

                    <InputBox
                        label='Vehicle Owner Name'
                        placeholder='Vehicle Owner Name'
                        required
                        inputrefs={inputrefs}
                        id='txtVehicleOwnerName'
                        value={formData.vehicleOwnerName}
                        maxLength='100'
                        onChange={(e) => {
                            setFormData({ ...formData, vehicleOwnerName: e.target.value })
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtMake'].focus();
                            }
                        }}
                    />

                    <SelectInputBox
                        label='Make'
                        inputrefs={inputrefs}
                        id='txtMake'
                        required
                        value={formData.make}
                        onChange={(e) => setFormData({
                            ...formData, make: e.target.value, vehicleModel: '',
                            fuelType: '',
                            seatingCapacity: '',
                            fuelEfficiency: '',
                            capacityInTon: '',
                        })}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') { inputrefs.current['txtVehicleModel'].focus() };
                        }}

                    >
                        <option value=''> - Select - </option>
                        {GetMakeModelType?.data?.dataList?.map((item, index) => (
                            <option key={item.name + index} value={item.code}>
                                {FindTranslatedKey(item.name)}
                            </option>
                        ))}


                    </SelectInputBox>

                    <SelectInputBox
                        label='Model Number'
                        placeholder='Model Number'
                        value={formData.vehicleModel}
                        onChange={(e) => setFormData({
                            ...formData, vehicleModel: e.target.value,
                            fuelType: '',
                            seatingCapacity: '',
                            fuelEfficiency: '',
                            capacityInTon: '',
                        })}
                        maxLength='50'


                        required
                        inputrefs={inputrefs}
                        id='txtVehicleModel'
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') { inputrefs.current['txtVehicleType'].focus() };
                        }}
                    >

                        <option value=''> - Select - </option>
                        {GetModelNumber?.data?.dataList?.map((item, index) => (
                            <option key={item.code + index} value={item.name}>
                                {FindTranslatedKey(item.name)}
                            </option>
                        ))}


                    </SelectInputBox>




                    <SelectInputBox
                        label='Vehicle Type'
                        inputrefs={inputrefs}
                        required
                        id='txtVehicleType'
                        value={formData.vehicleType}
                        onChange={(e) => setFormData({ ...formData, vehicleType: e.target.value })}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') { inputrefs.current['txtVehicleNumber'].focus() };
                        }}

                    >
                        <option value=''> - Select - </option>
                        {GetVehicleType?.data?.dataList?.map((item, index) => (
                            <option key={item.code + index} value={item.code}>
                                {FindTranslatedKey(item.name)}
                            </option>
                        ))}

                    </SelectInputBox>

                    <InputBox
                        label='Vehicle Number'
                        placeholder='Vehicle Number'
                        required
                        inputrefs={inputrefs}
                        id='txtVehicleNumber'
                        value={formData.vehicleNumber}
                        maxLength='20'
                        onChange={(e) => {
                            setFormData({ ...formData, vehicleNumber: e.target.value })
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtBodyType'].focus();
                            }
                        }}
                    />



                    <SelectInputBox
                        label='Body Type'
                        inputrefs={inputrefs}
                        required
                        id='txtBodyType'
                        value={formData.bodyType}
                        onChange={(e) => setFormData({ ...formData, bodyType: e.target.value })}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') { inputrefs.current['txtChassisNumber'].focus() };
                        }}

                    >
                        <option value=''> - Select - </option>
                        {GetBodyType?.data?.dataList?.map((item, index) => (
                            <option key={item.code + index} value={item.code}>
                                {FindTranslatedKey(item.name)}
                            </option>
                        ))}

                    </SelectInputBox>


                    <InputBox
                        label='Chassis Number'
                        placeholder='Chassis Number'
                        required
                        inputrefs={inputrefs}
                        id='txtChassisNumber'
                        value={formData.chassisNumber}
                        maxLength='50'
                        onChange={(e) => {
                            setFormData({ ...formData, chassisNumber: e.target.value })
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtEngineNumber'].focus();
                            }
                        }}
                    />

                    <InputBox
                        label='Engine Number'
                        placeholder='Engine Number'
                        inputrefs={inputrefs}
                        required
                        id='txtEngineNumber'
                        value={formData.engineNumber}
                        maxLength='50'
                        onChange={(e) => {
                            setFormData({ ...formData, engineNumber: e.target.value })
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtColor'].focus();
                            }
                        }}
                    />
                    <InputBox
                        label='Color'
                        placeholder='Color'
                        inputrefs={inputrefs}
                        required
                        id='txtColor'
                        value={formData.color}
                        maxLength='50'
                        onChange={(e) => {
                            setFormData({ ...formData, color: e.target.value })
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtPurchaseDate'].focus();
                            }
                        }}
                    />
                    <DateBox
                        inputrefs={inputrefs}
                        label="Purchase Date"
                        placeholder="Purchase Date"
                        required
                        id='txtPurchaseDate'
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtPurchaseValue'].focus()
                            };
                        }}
                        maxDate={new Date()}
                        selected={formData.purchaseDate === '' ? '' : new Date(formData.purchaseDate)}
                        onChange={(e) => handleDateChange(e, setFormData, formData, 'purchaseDate')}
                    />
                    <InputBox
                        label='Purchase Value'
                        placeholder='Purchase Value'
                        inputrefs={inputrefs}
                        required
                        id='txtPurchaseValue'
                        value={formData.purchaseValue}
                        maxLength='50'
                        onChange={(e) => {
                            setFormData({ ...formData, purchaseValue: convertToNumber(e.target.value) })
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtFuelType'].focus();
                            }
                        }}
                    />



                    <SelectInputBox
                        label='Fuel Type'
                        inputrefs={inputrefs}
                        id='txtFuelType'
                        required
                        value={formData.fuelType}
                        onChange={(e) => setFormData({ ...formData, fuelType: e.target.value })}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') { inputrefs.current['txtSeatingCapacity'].focus() };
                        }}

                    >
                        <option value=''> - Select - </option>
                        {GetFuelType?.data?.dataList?.map((item, index) => (
                            <option key={item.code + index} value={item.code}>
                                {FindTranslatedKey(item.name)}
                            </option>
                        ))}


                    </SelectInputBox>

                    <InputBox
                        label="Seating Capacity"
                        placeholder="Seating Capacity"
                        inputrefs={inputrefs}
                        required
                        id="txtSeatingCapacity"
                        value={formData.seatingCapacity}
                        maxLength='50'
                        onChange={(e) => {
                            setFormData({ ...formData, seatingCapacity: convertToNumber(e.target.value) })
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtFuelEfficiency'].focus();
                            }
                        }}
                    />

                    <InputBox
                        label={`Fuel Efficiency ${fuelTankCapacityLabel(formData.fuelType)}`}
                        placeholder="Fuel Efficiency"
                        id="txtFuelEfficiency"
                        inputrefs={inputrefs}
                        required
                        maxLength='50'
                        value={formData.fuelEfficiency}
                        onChange={(e) => {
                            setFormData({ ...formData, fuelEfficiency: convertToNumber(e.target.value) })
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtLoadCapacityInTons']?.focus();
                            }
                        }}
                    />

                    <InputBox
                        label="Load Capacity In Tons"
                        placeholder="Load Capacity"
                        id="txtLoadCapacityInTons"
                        required
                        inputrefs={inputrefs}
                        maxLength='50'
                        value={formData.loadCapacityInTons}
                        onChange={(e) => {
                            setFormData({ ...formData, loadCapacityInTons: convertToNumber(e.target.value) })
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtFuelTankCapacity']?.focus();
                            }
                        }}
                    />

                    <InputBox
                        label={`Fuel Tank Capacity ${fuelTankCapacityLabel(formData.fuelType)}`}
                        placeholder="Fuel Tank Capacity"
                        inputrefs={inputrefs}
                        id="txtFuelTankCapacity"
                        maxLength='50'
                        required
                        value={formData.fuelTankCapacity}
                        onChange={(e) => {
                            setFormData({ ...formData, fuelTankCapacity: convertToNumber(e.target.value) })
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtFastTag'].focus();
                            }
                        }}
                    />

                    <InputBox
                        label="Fast Tag No"
                        placeholder="Fast Tag No"
                        inputrefs={inputrefs}
                        id="txtFastTag"
                        maxLength='50'
                        value={formData.fastTagNo}
                        onChange={(e) => {
                            setFormData({ ...formData, fastTagNo: e.target.value })
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtPetroCard'].focus();
                            }
                        }}
                    />

                    <InputBox
                        label="Petrol Card No"
                        placeholder="Petrol Card No"
                        inputrefs={inputrefs}
                        id="txtPetroCard"
                        maxLength='50'
                        value={formData.FuelCardNo}
                        onChange={(e) => {
                            setFormData({ ...formData, FuelCardNo: e.target.value })
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                inputrefs.current['txtActive'].focus();
                            }
                        }}
                    />

                </div>

                <div className='row mt-2'>
                    <Switch
                        inputrefs={inputrefs}
                        label='GPS'
                        checked={formData.gps}
                        id='txtActive'
                        onKeyDown={(e) => {
                            if (formData.gps) {
                                if (e.key === 'Enter') {

                                    inputrefs.current['txtGPSdeviceID'].focus()
                                };
                            }
                            else {
                                e.preventDefault();
                                inputrefs.current['btn_Save'].focus()
                            }
                        }}
                        onChange={(e) => setFormData({ ...formData, gps: e.target.checked })}
                    />

                    {
                        formData.gps && (
                            <>
                                <SelectInputBox
                                    label='GPS device ID'
                                    inputrefs={inputrefs}
                                    id='txtGPSdeviceID'
                                    value={formData.gpsDeviceID}
                                    onChange={(e) => setFormData({ ...formData, gpsDeviceID: e.target.value })}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') { setFocus('txtgpsProvider') };
                                    }}

                                >
                                    <option value=''> - Select - </option>
                                    {GetGPSDeviceIDType?.data?.dataList?.map((item, index) => (
                                        <option key={item.code + index} value={item.code}>
                                            {FindTranslatedKey(item.name)}
                                        </option>
                                    ))}



                                </SelectInputBox>

                                <SelectInputBox
                                    label='GPS Provider'
                                    inputrefs={inputrefs}
                                    id='txtgpsProvider'
                                    value={formData.gpsProvider}
                                    onChange={(e) => setFormData({ ...formData, gpsProvider: e.target.value })}
                                    onKeyDown={(e) => {

                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            inputrefs.current['btn_Save'].focus();

                                        }
                                    }
                                    }

                                >
                                    <option value=''> - Select - </option>
                                    {GetGPSProviderType?.data?.dataList?.map((item, index) => (
                                        <option key={item.code + index} value={item.code}>
                                            {FindTranslatedKey(item.name)}
                                        </option>
                                    ))}



                                </SelectInputBox>
                            </>)}
                </div>

                <div className="d-flex align-items-center mt-2">




                    <FormButton
                        id='btn_Save'
                        saveicon="fa fa-arrow-right"
                        savetext="Next"
                        inputrefs={inputrefs}
                        handleSubmit={() => { handleSubmit("PermitCompliance"); }}
                        handleClear={handleReset}
                        Export={false}
                        handleExport={false}

                    />

                </div>

            </div>




        </>
    )
}

export default VehicleBasicDetails;