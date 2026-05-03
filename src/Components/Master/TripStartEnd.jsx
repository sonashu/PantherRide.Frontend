import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { ApiCall, FindTranslatedKey } from "../../CommonComponents/CustomHooks";
import { BulkClearData } from "../../CommonComponents/ExportData";
import { setSubLoading } from "../../Redux/Services/AuthSlice";
import { NotificationSound } from "../../CommonComponents/CommonNotification";

import { AutoCompleteBoxNew, FormButton, InputBox, Switch } from "../../CommonComponents/InputBox";



const TripStartEnd = ({ menuText }) => {
    //--inital state--//
    const dispatch = useDispatch();
    const inputrefs = useRef([]);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        tripNo: "",
        vehicleNo: "",
        driverName: "",
        origin: "",
        destination:"",
        tripStart: false,
        tripEnd:true
    })

    //--handle Clear Functionality--//
    const handleClear = () => {
        setFormData({
            tripNo: "",
            vehicleNo: "",
            driverName: "",
            origin: "",
            destination: "",
            tripStart: false,
            tripEnd: true
        });
        inputrefs.current['txtTripNo'].focus();
    };

  

    //--handle Submit Function--//
    const handleSubmit = async () => {
        await dispatch(setSubLoading(true))
        let data = await ApiCall('/api/Master/InsertTripStartEnd', formData)
        await dispatch(setSubLoading(false))
        await NotificationSound(data.status, data.message, data.focus, inputrefs, handleClear);
    };

    //-- Grid data function--//
    const getTripDetail = async (tripNo) => {
       
        let GetData = {
            TripNo: tripNo,
            "Type": "S",
        }
        setLoading(true)
        let data = await ApiCall('/api/Master/GetTripNoDetails', GetData);

        setLoading(false)
        await dispatch(setSubLoading(false))
        if (data.status === 'UNAUTHORIZED' || data.status === 'ERROR' || data.status === 'EXPIRED') {
            await NotificationSound(data.status, data.message, data.focus, inputrefs);
        }
        else {

           
            let status = (data?.tripStatus || "").toLowerCase()
            if (data) {
                setFormData((pre) => ({
                    ...pre,
                    vehicleNo: data?.vechileNo,
                    driverName: data?.driverName,
                    origin: data?.origin,
                    destination: data?.destination,

                    tripStart: status === "start" ? false : false,
                    tripEnd: status === "end" ? true : true
                }))
            }
        }
        
    };

    useEffect(() => {
        if (formData.tripNo) {
            getTripDetail(formData.tripNo);
        }
    }, [formData.tripNo])
 
    useEffect(() => {
        document.title = 'Trip Start End'
        inputrefs.current['txtTripNo'].focus();
    }, [])

    return (
        <>
            <div className='main-card card border-0'>
                <div className='card-header mb-1'>
                    <h6 className="m-0"> {menuText ? menuText : FindTranslatedKey('Trip Start End')}</h6>
                </div>
                <div className='card-body row'>
                    <div className='col-md-12 col-lg-12'>

                        <div className='row'>
                       
                            <AutoCompleteBoxNew
                                divclassname='col-md-2 col-sm-6 mb-3'
                                label='Trip No'
                                placeholder='Trip No'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtTripNo'
                                value={formData.tripNo}
                               
                                maxLength='50'
                                onChange={
                                    (event, newInputValue) => {
                                        newInputValue = newInputValue || '';
                                        if (event.type !== 'keydown') {
                                            setFormData({ ...formData, tripNo: newInputValue, vehicleNo: "", driverName: "", origin: "", destination: "", tripStart: false, tripEnd:false})
                                        }
                                    }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtExpenseType']?.focus();
                                    }
                                }}
                                contextKey={formData.vehicleNo}
                                autocompleteType='GetStartTripNo'
                            />

                            



                        </div>
                        {formData.vehicleNo && (
                            <div className="col-md-12 col-lg-12 mb-3 bg-white rounded-3 shadow-sm sectionArea" style={{ "--section-border-color": "purple" }} >
                                <div className='card-header mb-1'>
                                    <h6 className="m-0"> {menuText ? menuText : FindTranslatedKey('Trip Details')}</h6>
                                </div>
                                <div className="card shadow-sm border-0">
                                    <div className="card-body">
                                        <div className="row">

                                            <div className="col-md-3 col-sm-6 mb-2">
                                                <label className="text-muted small">Vehicle Number</label>
                                                <div className="fw-semibold">{formData.vehicleNo}</div>
                                            </div>

                                            <div className="col-md-3 col-sm-6 mb-2">
                                                <label className="text-muted small">Driver Name</label>
                                                <div className="fw-semibold">{formData.driverName}</div>
                                            </div>

                                            <div className="col-md-3 col-sm-6 mb-2">
                                                <label className="text-muted small">Origin</label>
                                                <div className="fw-semibold">{formData.origin}</div>
                                            </div>

                                            <div className="col-md-3 col-sm-6 mb-2">
                                                <label className="text-muted small">Destination</label>
                                                <div className="fw-semibold">{formData.destination}</div>
                                            </div>

                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}


                        <div className='row pb-1'>
                            <FormButton
                                savetext="End"
                                id='btnSave'
                                inputrefs={inputrefs}
                                handleSubmit={handleSubmit}
                                Export={false }
                                handleClear={handleClear} />
                        </div>

                    </div>
                   
                  

                </div>

            </div>
          
        </>
    )
}
export default TripStartEnd;