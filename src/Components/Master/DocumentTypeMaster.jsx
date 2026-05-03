import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { NotificationSound } from "../../CommonComponents/CommonNotification";
import { ApiCall, FindTranslatedKey, convertToNumber, deleteData, initializeFilterData } from "../../CommonComponents/CustomHooks";
import { handleDownloadExcel } from "../../CommonComponents/ExportData";
import { AutoCompleteBoxNew, FormButton, InputBox, Switch } from "../../CommonComponents/InputBox";
import { Table } from "../../CommonComponents/Table";
import { setSubLoading } from "../../Redux/Services/AuthSlice";

const DocumentTypeMaster = ({ menuText }) => {
    //--inital state--//
    const dispatch = useDispatch();
    const inputrefs = useRef([]);
    const [loading, setLoading] = useState(false);
    const [sortConfig, setSortConfig] = useState({ SortColumn: null, SortOrder: null });
    const [currentPageNo, setCurrentPageNo] = useState(1);
    let [result, setResult] = useState([]);
    const [filterData, setFilterData] = useState(initializeFilterData)
    const [formData, setFormData] = useState({
        documentTypeID: "",
        documentName: "",
        usedInPage: "",
        documentNoRequired: true,
        expiryDateRequired:true,
        sortNo: "",
        mandatory:true,
        active: true
    })

    //--handle Clear Functionality--//
    const handleClear = () => {
        setFormData({
            documentTypeID: "",
            documentName: "",
            documentNoRequired: true,
            expiryDateRequired: true,
            usedInPage: "",
            sortNo: "",
            mandatory: true,
           
            active: true
        });
        filterData.SearchText = ''
        getDocumentTypeMasterData();
        inputrefs.current['txtDocumentName'].focus();
    };

    //--handle Submit Function--//
    const handleSubmit = async () => {
        await dispatch(setSubLoading(true))
        let data = await ApiCall('/api/Master/InsertUpdateDocumentTypeMaster', formData)
        await dispatch(setSubLoading(false))
        await NotificationSound(data.status, data.message, data.focus, inputrefs, handleClear);
    };
    //--handle Delete Function--//
    const handleDelete = async (ID) => {
        await dispatch(setSubLoading(true))
        await deleteData('/api/Master/DeleteDocumentTypeMaster', { documentTypeID: ID }, getDocumentTypeMasterData, handleClear, '', inputrefs)
        await dispatch(setSubLoading(false))
    };

    //--handle Sorting Function--//
    const handleSorting = (SortColumn) => {
        let SortOrder = 'ASC';

        if (sortConfig && sortConfig.SortColumn === SortColumn && sortConfig.SortOrder === 'ASC') {
            SortOrder = 'DESC';
        }
        setSortConfig({ SortColumn, SortOrder });
    };

    //--handle Edit Function--//
    const handleEdit = async (id) => {
        await dispatch(setSubLoading(true))
        let editData = await ApiCall('/api/Master/EditDocumentTypeMaster', { documentTypeID: id })
        await dispatch(setSubLoading(false))
        if (editData.status === 'UNAUTHORIZED' || editData.status === 'ERROR' || editData.status === 'EXPIRED') {
            await NotificationSound(editData.status, editData.message, editData.focus, inputrefs);
        }
        else {
            let record = editData.data
            setFormData((pre) => ({
                ...pre, ...record
            }))
        }
    };

    //-- Grid data function--//
    const getDocumentTypeMasterData = async (CurrentPage) => {
        let PageIndex = 1
        if (CurrentPage !== undefined && typeof (CurrentPage) !== "object") {
            PageIndex = CurrentPage;
            setCurrentPageNo(CurrentPage);
        }
        else {
            setCurrentPageNo(1);
        }
        let GetData = {
            ...filterData,
            ...sortConfig,
            "PageIndex": PageIndex.toString(),
            "Type": "S",
        }
        setLoading(true)
        let data = await ApiCall('/api/Master/ShowDocumentTypeMaster', GetData)
        setResult(data)
        setLoading(false)
        if (data.Status === 'EXPIRED') {
            await NotificationSound(data.Status, data.Message, data.focus, inputrefs);
        }
    };

    const handleChange1 = (event, value) => {
        getDocumentTypeMasterData(value);
    };



    useEffect(() => {
        getDocumentTypeMasterData();
    }, [sortConfig])

    useEffect(() => {
        document.title = 'Document Type Master'
        inputrefs.current['txtDocumentName'].focus();
    }, [])

    return (
        <>
            <div className='main-card card border-0'>
                <div className='card-header mb-1'>
                    <h6 className="m-0"> {menuText ? menuText : FindTranslatedKey('Document Type Master')}</h6>
                </div>
                <div className='card-body row'>
                    <div className='col-md-12 col-lg-12'>

                        <div className='row'>

                            <InputBox
                                divclassname="col-12 col-sm-6 col-md-3"

                                label='Document Name'
                                placeholder='Document Name'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtDocumentName'
                                value={formData.documentName}
                                maxLength='50'
                                onChange={(e) => {
                                    setFormData({ ...formData, documentName: e.target.value })
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtUsedInPage'].focus();
                                    }
                                }}
                        />
                        <AutoCompleteBoxNew
                                divclassname="col-12 col-sm-6 col-md-3"

                                label='Used In Page'
                                placeholder='Used In Page'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtUsedInPage'
                                value={formData.usedInPage||""}
                                maxLength='50'
                            onChange={
                                (event, newInputValue) => {
                                    newInputValue = newInputValue || '';
                                    if (event.type !== 'keydown') {
                                        setFormData({ ...formData, usedInPage: newInputValue })
                                    }
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtSortNo'].focus();
                                    }
                            }}
                                autocompleteType='GetUsedInPage'
                            />
                            <InputBox
                                divclassname="col-12 col-sm-6 col-md-3"

                                label='Sort No.'
                                placeholder='Sort No.'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtSortNo'
                                value={formData.sortNo}
                                maxLength='2'
                                onChange={(e) => {
                                    setFormData({ ...formData, sortNo:convertToNumber(e.target.value) })
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtDocumentNoRequired'].focus();
                                    }
                                }}
                            />
                            <Switch
                                divclassname='col-md-3  col-sm-3'
                            label='Document No. Required'
                            inputrefs={inputrefs}
                            id='txtDocumentNoRequired'
                            checked={formData.documentNoRequired}
                            onChange={(e) => setFormData({ ...formData, documentNoRequired: e.target.checked })}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') { inputrefs.current['txtExpiryDateRequired'].focus() };
                            }}
                           

                            /><Switch
                                divclassname="col-12 col-sm-6 col-md-3"
                            label='Expiry Date Required'
                            inputrefs={inputrefs}
                            id='txtExpiryDateRequired'
                            checked={formData.expiryDateRequired}
                            onChange={(e) => setFormData({ ...formData, expiryDateRequired: e.target.checked })}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') { inputrefs.current['txtMandatory'].focus() };
                            }}
                         


                        />
                            <Switch
                                divclassname="col-12 col-sm-6 col-md-3"
                                label='Mandatory'
                                inputrefs={inputrefs}
                                id='txtMandatory'
                                checked={formData.mandatory}
                                onChange={(e) => setFormData({ ...formData, mandatory: e.target.checked })}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {  inputrefs.current['txtActive'].focus() };
                                }}
                               

                            />

                            <Switch
                                divclassname="col-12 col-sm-6 col-md-3"
                                label='Active'
                                inputrefs={inputrefs}
                                id='txtActive'
                                checked={formData.active}
                                onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') { e.preventDefault(); inputrefs.current['btnSave'].focus() };
                                }}
                                
                            />
                        </div>

                        <div className='mt-3'>
                            <FormButton
                                id='btnSave'
                                inputrefs={inputrefs}
                                handleSubmit={handleSubmit}
                                handleExport={async () => {
                                    await dispatch(setSubLoading(true))
                                    await handleDownloadExcel('/api/Master/ShowDocumentTypeMaster', filterData, 'DocumentTypeMaster')
                                    await dispatch(setSubLoading(false))
                                }}
                                handleClear={handleClear} />
                      </div>
                    </div>

                </div>

            </div>
            <Table handleEdit={handleEdit}
                handleDelete={handleDelete}
                PageName={'DocumentTypeMaster'}
                loading={loading}
                handleFilter={() => {
                    getDocumentTypeMasterData()
                    setFilterData({
                        ...filterData,
                    })
                }}
                filterData={filterData}
                tableData={result}
                setFilterData={setFilterData}
                currentPageNo={currentPageNo}
                handleChange1={handleChange1}
                handleSorting={handleSorting}
                sortConfig={sortConfig}
            />
        </>
    )
}
export default DocumentTypeMaster;