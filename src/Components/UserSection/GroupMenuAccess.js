import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { ColorRing } from 'react-loader-spinner';
import { useDispatch } from "react-redux";
import { CommonApiData, autoCompleteDelay } from "../../CommonComponents/EnvConfig";
import { setSubLoading } from "../../Redux/Services/AuthSlice";
import { triggerSidebarRefresh } from "../../Redux/Services/headerSlice";
import { ApiCall, DropDownData, FetchAutoCompleteData, FindTranslatedKey } from "../../CommonComponents/CustomHooks";
import { NotificationSound } from "../../CommonComponents/CommonNotification";
import { AutoCompleteBox, FormButton, SelectInputBox } from "../../CommonComponents/InputBox";

const GroupMenuAccess = () => {
    const dispatch = useDispatch();
    const [CheckView, setCheckView] = useState(false);
    const GetGroupName = DropDownData('GetGroupName');
    const [CheckEdit, setCheckEdit] = useState(false);
    const [loading, setLoading] = useState(true);
    const [CheckDel, setCheckDel] = useState(false);
    const [CheckAdd, setCheckAdd] = useState(false);
    const [CheckExp, setCheckExp] = useState(false);
    const [CheckAll, setCheckAll] = useState(false);
    const [autoCompleteOptions, setAutoCompleteOptions] = useState([]);
    const [groupName, setgroupName] = useState('');

    const inputrefs = useRef([]);
    const commonData = CommonApiData()

    let MPageID = '';
    const [formData, setFormData] = useState(null)

    let Request = {

        data: formData,
        "userGroupID": groupName,
    }

    const handleSubmit = async () => {
        await dispatch(setSubLoading(true))
        let data = await ApiCall(`/api/User/InsertUpdateGroupUserRights`, Request)
        await dispatch(setSubLoading(false))
        await NotificationSound(data.status, data.message, data.focus, inputrefs, HandleReset)
        dispatch(triggerSidebarRefresh());
    }

    const autoCompleteTimeoutRef = useRef(null);

    const handleAutoCompleteChange = (event, newValue, field, type) => {
        if (autoCompleteTimeoutRef.current) {
            clearTimeout(autoCompleteTimeoutRef.current);
        }
        autoCompleteTimeoutRef.current = setTimeout(async () => {
            const autoOptions = await FetchAutoCompleteData('', newValue, type, '');
            setAutoCompleteOptions(autoOptions ? autoOptions : []);
        }, autoCompleteDelay);
    };




    const getData = async (user) => {
        let GetData = {
            UserGroupID: user ? user : ''
        }
        setLoading(false)
        setCheckAll(false)
        setCheckAdd(false)
        setCheckEdit(false)
        setCheckDel(false)
        setCheckExp(false)
        setCheckView(false)
        let data = await ApiCall(`/api/User/GetMenuUserGroupRight`, GetData)
        setLoading(true)

        setFormData(data.getGroupUserRightsMenu)
    };

    const ViewCheckAll = () => {
        const updatedData = [...formData];
        if (CheckView === false) {
            for (let i = 0; i < updatedData.length; i++) {
                updatedData[i]['view'] = true;
            }
            setFormData(updatedData);
            setCheckView(true);
        } else {
            for (let i = 0; i < updatedData.length; i++) {
                updatedData[i]['view'] = false;
                updatedData[i]['add'] = false;
                updatedData[i]['edit'] = false;
                updatedData[i]['del'] = false;
                updatedData[i]['exp'] = false;
                updatedData[i]['all'] = false;
            }
            setFormData(updatedData);
            setCheckView(false);
            setCheckAdd(false);
            setCheckEdit(false);
            setCheckDel(false);
            setCheckExp(false);
            setCheckAll(false);
        }
    };


    const AddCheckAll = () => {
        if (CheckAdd === false) {
            for (let i = 0; i < formData.length; i++) {
                const updatedData = [...formData];
                updatedData[i]['add'] = true;
                setFormData(updatedData);
            }
            setCheckAdd(true)
        } else if (CheckAdd === true) {
            setCheckAdd(false)
            for (let i = 0; i < formData.length; i++) {
                const updatedData = [...formData];
                updatedData[i]['add'] = false;
                setFormData(updatedData);
            }
        }
    };

    const EditCheckAll = () => {
        if (CheckEdit === false) {
            for (let i = 0; i < formData.length; i++) {
                const updatedData = [...formData];
                updatedData[i]['edit'] = true;
                setFormData(updatedData);
            }
            setCheckEdit(true)
        } else if (CheckEdit === true) {
            setCheckEdit(false)
            for (let i = 0; i < formData.length; i++) {
                const updatedData = [...formData];
                updatedData[i]['edit'] = false;
                setFormData(updatedData);
            }
        }
    };

    const DelCheckAll = () => {
        if (CheckDel === false) {
            for (let i = 0; i < formData.length; i++) {
                const updatedData = [...formData];
                updatedData[i]['del'] = true;
                setFormData(updatedData);
            }
            setCheckDel(true)
        } else if (CheckDel === true) {
            setCheckDel(false)
            for (let i = 0; i < formData.length; i++) {
                const updatedData = [...formData];
                updatedData[i]['del'] = false;
                setFormData(updatedData);
            }
        }
    };

    const ExpCheckAll = () => {
        if (CheckExp === false) {
            for (let i = 0; i < formData.length; i++) {
                const updatedData = [...formData];
                updatedData[i]['exp'] = true;
                setFormData(updatedData);
            }
            setCheckExp(true)
        } else if (CheckExp === true) {
            setCheckExp(false)
            for (let i = 0; i < formData.length; i++) {
                const updatedData = [...formData];
                updatedData[i]['exp'] = false;
                setFormData(updatedData);
            }
        }
    };

    const AllCheckAll = () => {
        if (CheckAll === false) {
            for (let i = 0; i < formData.length; i++) {
                const updatedData = [...formData];
                updatedData[i]['view'] = true;
                updatedData[i]['add'] = true;
                updatedData[i]['del'] = true;
                updatedData[i]['exp'] = true;
                updatedData[i]['edit'] = true;
                updatedData[i]['all'] = true;
                setFormData(updatedData);
            }
            setCheckAll(true)
            setCheckAdd(true)
            setCheckEdit(true)
            setCheckView(true)
            setCheckDel(true)
            setCheckExp(true)

        } else if (CheckAll === true) {
            setCheckAll(false)
            setCheckAdd(false)
            setCheckEdit(false)
            setCheckDel(false)
            setCheckExp(false)
            setCheckView(false)
            for (let i = 0; i < formData.length; i++) {
                const updatedData = [...formData];
                updatedData[i]['view'] = false;
                updatedData[i]['add'] = false;
                updatedData[i]['del'] = false;
                updatedData[i]['exp'] = false;
                updatedData[i]['edit'] = false;
                updatedData[i]['all'] = false;
                setFormData(updatedData);
            }
        }
    };

    const CheckByFolderNameCheckBox = (e, index, mPageID) => {

        for (let i = 0; i < formData.length; i++) {
            const updatedData = [...formData];
            if (updatedData[i]['mPageID'] === mPageID) {
                if (e.target.checked === true) {
                    updatedData[i]['view'] = true;
                    updatedData[i]['add'] = true;
                    updatedData[i]['del'] = true;
                    updatedData[i]['exp'] = true;
                    updatedData[i]['edit'] = true;
                    updatedData[i]['all'] = true;
                }
                else {
                    updatedData[i]['view'] = false;
                    updatedData[i]['add'] = false;
                    updatedData[i]['del'] = false;
                    updatedData[i]['exp'] = false;
                    updatedData[i]['edit'] = false;
                    updatedData[i]['all'] = false;
                }
            }
            setFormData(updatedData);
        }
    }

    const HandleReset = () => {
        getData()
        setgroupName('')
        inputrefs.current['txtUserGroupID'].focus()
    }

    //const RightToLeftCheck = (e, index) => {
    //    if (e.target.checked === true) {
    //        formData[index].view = true
    //        formData[index].add = true
    //        formData[index].exp = true
    //        formData[index].del = true
    //        formData[index].edit = true
    //    } else {
    //        formData[index].view = false
    //        formData[index].add = false
    //        formData[index].exp = false
    //        formData[index].del = false
    //        formData[index].edit = false
    //    }
    //};

    const handleCheckboxChange = (pageID, key) => {
        const updatedData = formData.map(item => {
            if (item.pageID === pageID) {
                const updatedItem = { ...item, [key]: !item[key] };

                // If view unchecked → reset others
                if (key === 'view' && !updatedItem.view) {
                    updatedItem.add = false;
                    updatedItem.edit = false;
                    updatedItem.del = false;
                    updatedItem.exp = false;
                    updatedItem.all = false;
                }

                //  If ALL checked → enable all
                if (key === 'all' && !item.all) {
                    updatedItem.view = true;
                    updatedItem.add = true;
                    updatedItem.edit = true;
                    updatedItem.del = true;
                    updatedItem.exp = true;
                    updatedItem.all = true;
                }

                //  If ALL unchecked → disable all
                if (key === 'all' && item.all) {
                    updatedItem.view = false;
                    updatedItem.add = false;
                    updatedItem.edit = false;
                    updatedItem.del = false;
                    updatedItem.exp = false;
                    updatedItem.all = false;
                }

                return updatedItem;
            }
            return item;
        });

        setFormData(updatedData);
    };



    useEffect(() => {
        document.title = 'Group Menu Access'
        getData();
        inputrefs.current['txtUserGroupID']?.focus()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return (
        <>
            <div className='main-card card border-0'>
                <div className='card-header mb-1'>
                    <h6 className="m-0"> {FindTranslatedKey('Group Menu Access')}</h6>
                </div>
                <div className='card-body'>
                    <div className='row'>


                        <SelectInputBox
                            divclassname='col-md-3 col-3 mb-1 cntrl-width'
                            id="txtUserGroupID"
                            value={groupName}
                            label="Group Name"
                            required={true}
                            inputrefs={inputrefs}
                            onChange={(event) => {
                                const selectedValue = event.target.value
                                setgroupName(selectedValue);
                                handleAutoCompleteChange(event, selectedValue, 'groupName', 'GetUserGroupRight');
                                getData(selectedValue);
                                console.log(selectedValue);
                            }}
                            onKeyPress={(e) => {
                                if (e.key === 'Enter') {
                                    inputrefs.current['btnSave']?.focus();
                                }
                            }}
                        >

                            <option value="">{`- ${FindTranslatedKey('Select')} -`}</option>
                            {GetGroupName?.data?.dataList?.map((item, index) => (
                                <option key={item.code + index} value={item.code}>
                                    {FindTranslatedKey(item.name)}
                                </option>
                            ))}
                        </SelectInputBox>
                    </div>
                    <FormButton
                        wrapperClass="d-block d-md-flex mt-1"
                        id='btnSave'
                        inputrefs={inputrefs}
                        Export={false}
                        handleSubmit={handleSubmit}
                        handleClear={HandleReset}
                    />
                </div>
                <>
                    <div className='card-body'>
                        {loading ?
                            <div className="table-responsive">
                                {formData ?
                                    (
                                        <table className="table border">
                                            <thead>
                                                <tr id='light-dark' key={'Header'}>
                                                    <th>{FindTranslatedKey('Folder Name')}</th>
                                                    <th></th>
                                                    <th>{FindTranslatedKey('Page')}</th>

                                                    <th> <div className="d-flex"><input className='me-1' type="checkbox" onChange={ViewCheckAll} checked={CheckView} id='View' style={{ accentColor: '#DABE6D' }} /><label htmlFor='View' style={{ fontSize: "12px", fontWeight: "bold", color: "var(--light-text)", fontFamily: "Rubik, 'Times New Roman', serif" }}> {FindTranslatedKey('View')} </label></div></th>
                                                    <th> <div className="d-flex"><input className='me-1' type="checkbox" onChange={AddCheckAll} checked={CheckAdd} disabled={!CheckView} id='Add' style={{ accentColor: '#DABE6D' }} /><label htmlFor='Add' style={{ fontSize: "12px", fontWeight: "bold", color: "var(--light-text)", fontFamily: "Rubik, 'Times New Roman', serif" }}> {FindTranslatedKey('Add')} </label> </div></th>
                                                    <th> <div className="d-flex"><input className='me-1' type="checkbox" onChange={EditCheckAll} checked={CheckEdit} disabled={!CheckView} id='Edit' style={{ accentColor: '#DABE6D' }} /><label htmlFor='Edit' style={{ fontSize: "12px", fontWeight: "bold", color: "var(--light-text)", fontFamily: "Rubik, 'Times New Roman', serif" }}> {FindTranslatedKey('Edit')} </label> </div></th>
                                                    <th> <div className="d-flex"><input className='me-1' type="checkbox" onChange={DelCheckAll} checked={CheckDel} disabled={!CheckView} id='Delete' style={{ accentColor: '#DABE6D' }} /><label htmlFor='Delete' style={{ fontSize: "12px", fontWeight: "bold", color: "var(--light-text)", fontFamily: "Rubik, 'Times New Roman', serif" }}> {FindTranslatedKey('Delete')} </label> </div></th>
                                                    <th> <div className="d-flex"><input className='me-1' type="checkbox" onChange={ExpCheckAll} checked={CheckExp} disabled={!CheckView} id='Export' style={{ accentColor: '#DABE6D' }} /><label htmlFor='Export' style={{ fontSize: "12px", fontWeight: "bold", color: "var(--light-text)", fontFamily: "Rubik, 'Times New Roman', serif" }}> {FindTranslatedKey('Export')} </label> </div></th>
                                                    <th> <div className="d-flex"><input className='me-1' type="checkbox" onChange={AllCheckAll} checked={CheckAll} id='CheckAll' style={{ accentColor: '#DABE6D' }} /><label htmlFor='CheckAll' style={{ fontSize: "12px", fontWeight: "bold", color: "var(--light-text)", fontFamily: "Rubik, 'Times New Roman', serif" }}> {FindTranslatedKey('CheckAll')} </label> </div></th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {formData && Object.entries(
                                                    formData.reduce((acc, item) => {
                                                        if (!acc[item.mPageID]) acc[item.mPageID] = { folderName: item.folderName, pages: [] };
                                                        acc[item.mPageID].pages.push(item);
                                                        return acc;
                                                    }, {})
                                                ).map(([mPageID, folderData], folderIndex) => (
                                                    <React.Fragment key={mPageID}>
                                                        {/* Folder row with folder-level checkbox */}
                                                        {folderIndex > 0 &&
                                                            <tr id='green-dark'>
                                                                <td><br /></td>
                                                                <td><br /></td>
                                                                <td><br /></td>
                                                                <td><br /></td>
                                                                <td><br /></td>
                                                                <td><br /></td>
                                                                <td><br /></td>
                                                                <td><br /></td>
                                                                <td><br /></td>
                                                            </tr>
                                                        }
                                                   
                                                        {folderData.pages.map((item, index) => (
                                                            <tr key={item.pageID}>

                                                                {index === 0 && (
                                                                    <td rowSpan={folderData.pages.length} className="text-danger fs-6 fw-bold "
                                                                        >
                                                                        {folderData.folderName ? FindTranslatedKey(folderData.folderName) : null}
                                                                    </td>
                                                                )}

                                                                {index === 0 && (
                                                                    <td rowSpan={folderData.pages.length}
                                                                        >
                                                                        <span className="MM">
                                                                            <input
                                                                                style={{ accentColor: '#DABE6D' }}
                                                                                type="checkbox"
                                                                                onClick={(e) => CheckByFolderNameCheckBox(e, 0, mPageID)}
                                                                            />
                                                                        </span>
                                                                    </td>
                                                                )}


                                                                <td style={{ paddingTop: '8px' }}>{FindTranslatedKey(item.page)}</td>
                                                                <td>
                                                                    <span className="MM">
                                                                        <input
                                                                            style={{ marginTop: '4px', accentColor: '#DABE6D' }}
                                                                            name="view"
                                                                            type="checkbox"
                                                                            checked={item.view}
                                                                            onChange={(e) => handleCheckboxChange(item.pageID, 'view',e)}
                                                                        />
                                                                    </span>
                                                                </td>
                                                                <td>
                                                                    <span className="MM">
                                                                        <input
                                                                            style={{ marginTop: '4px', accentColor: '#DABE6D' }}
                                                                            name="add"
                                                                            type="checkbox"
                                                                            checked={item.add}
                                                                            onChange={() => handleCheckboxChange(item.pageID, 'add')}
                                                                            disabled={!item.view}
                                                                        />
                                                                    </span>
                                                                </td>
                                                                <td>
                                                                    <span className="MM">
                                                                        <input
                                                                            style={{ marginTop: '4px', accentColor: '#DABE6D' }}
                                                                            name="edit"
                                                                            type="checkbox"
                                                                            checked={item.edit} 
                                                                            onChange={() => handleCheckboxChange(item.pageID, 'edit')}
                                                                            disabled={!item.view}
                                                                        />
                                                                    </span>
                                                                </td>
                                                                <td>
                                                                    <span className="MM">
                                                                        <input
                                                                            style={{ marginTop: '4px', accentColor: '#DABE6D' }}
                                                                            name="del"
                                                                            type="checkbox"
                                                                            checked={item.del}
                                                                            onChange={() => handleCheckboxChange(item.pageID, 'del')}
                                                                            disabled={!item.view}
                                                                        />
                                                                    </span>
                                                                </td>
                                                                <td>
                                                                    <span className="MM">
                                                                        <input
                                                                            style={{ marginTop: '4px', accentColor: '#DABE6D' }}
                                                                            name="exp"
                                                                            type="checkbox"
                                                                            checked={item.exp}
                                                                            onChange={() => handleCheckboxChange(item.pageID, 'exp')}
                                                                            disabled={!item.view}
                                                                        />
                                                                    </span>
                                                                </td>
                                                                <td>
                                                                    <span className="MM">
                                                                        <input
                                                                            style={{ marginTop: '4px', accentColor: '#DABE6D' }}
                                                                            name="all"
                                                                            type="checkbox"
                                                                            checked={item.all}
                                                                           
                                                                            onChange={() => handleCheckboxChange(item.pageID, 'all')}
                                                                            disabled={!item.view}
                                                                        />
                                                                    </span>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </React.Fragment>
                                                ))}


                                            </tbody>
                                        </table>
                                    ) : (<></>)}
                            </div>
                            : <><center>
                                <ColorRing
                                    visible={true}
                                    height="80"
                                    width="80"
                                    ariaLabel="blocks-loading"
                                    wrapperStyle={{}}
                                    wrapperClass="blocks-wrapper"
                                    colors={['#c59b3f', '#d6b74c', '#e6cd70', '#efde8c', '#f3e38b']}
                                />
                            </center></>}
                    </div>
                </>
            </div>
        </>
    )
}
export default GroupMenuAccess;

