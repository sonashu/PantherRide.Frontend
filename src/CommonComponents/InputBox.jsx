import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import React, { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { FileUploader } from "react-drag-drop-files";
import Draggable from 'react-draggable';
import ReactTimePicker from 'react-time-picker';
import { CartesianGrid, Legend, Line, LineChart, Tooltip, XAxis, YAxis } from 'recharts';
import { FetchAutoCompleteData, FileUploadChild } from './CustomHooks';
import { CommonApiData, autoCompleteDelay } from './EnvConfig';
import PopupWithIcon from './Popups';
import { GetSession } from './cryptoUtils';
import { NotificationSound } from './CommonNotification';

export const FormButton = (props) => {
    let { btn, buttonLogo, handleButton, buttonText, wrapperClass = 'd-block d-md-flex', divSaveClassname = 'btn btn-rounded btn-success', resetText = 'Reset', handleSubmit, handleExport, handleClear, handleSearch, id = null, search = false, searchText = 'Search', inputrefs, children, save = true, Export = true, update = false, Reset = true, saveicon = null, savetext = 'Save' } = props
    return (
        <div className={wrapperClass}>
            {search &&
                <button type="button" name={id}
                    onClick={handleSearch}
                    ref={ref => (inputrefs ? inputrefs.current[id] = ref : null)}
                    className="btn btn-rounded btn-primary">
                    <span className=" text-white me-2">
                        <i className="fa fa-search color-warning">
                        </i>
                    </span>{searchText}</button>
            }
            {btn &&
                <button type="button" name={id}
                    onClick={handleButton}
                    ref={ref => (inputrefs ? inputrefs.current[id] = ref : null)}
                    className={divSaveClassname}>
                    <span className=" text-white me-2">

                        {buttonLogo ? <span className="ms-2"> <i className={buttonLogo}></i></span> : <i className="fa">&#xf0c7;</i>}
                    </span>{buttonText}</button>
            }

            {save &&
                <button type="button" name={id}
                    ref={ref => (inputrefs ? inputrefs.current[id] = ref : null)}
                    onClick={handleSubmit}
                    className={divSaveClassname}>
                    <span className=" text-white me-2">
                        {saveicon ? <i className={saveicon}></i> : <i className="fa">&#xf0c7;</i>}
                    </span>{savetext}</button>
            }
            {update &&
                <button type="button" name={id}
                    onClick={handleSubmit}
                    className="btn btn-rounded btn-success">
                    <span className=" text-white me-2">
                        <i className="fa fa-upload color-warning">
                        </i>
                    </span>Update</button>
            }
            {Export &&
                <button type="button" className="btn btn-rounded btn-warning" name={id}
                    onClick={handleExport}
                ><span className=" text-warning me-2"><i className="fa fa-download text-white color-success"></i>
                    </span>Export</button>
            }
            {Reset &&
                <button type="button" name={id} onClick={handleClear} className="btn btn-rounded btn-danger"><span className="text-white me-2"><i className="fa-solid fa-arrow-rotate-left"></i>
                </span>{resetText}</button>}

            {children}

        </div>
    )
}



export const ImportButton = ({ BulkSubmit, handleBulk, downloadFormat, downloadUpdateFormat, children, Status = [], ErrorData, fileName = '', isUpdateBulk, formData, setFormData }) => {

    return (
        <div className='p-2 w-100' style={{ 'borderRadius': '8px', border: '1px dashed var(--border-color)' }}>
            <label className="form-label p-2">{'Bulk Upload'}
                <span style={{ color: "red" }}> *</span>
            </label>
            <FileUploader classes='file-uploader bulk-upload'
                handleChange={BulkSubmit}
                types={["xlsx"]}
                children={<FileUploadChild label='' message={fileName} types={["xlsx"]} />}
            />
            <div className="d-flex align-items-center gap-2 mt-2 flex-wrap">
                <button
                    type="button"
                    className="btn btn-rounded btn-warning mb-0"
                    style={{ minWidth: '8px' }}
                    onClick={handleBulk}
                >
                    <i className="fa fa-upload text-white color-success"></i> Upload
                </button>

                <div
                    style={{
                        minWidth: '8px',
                        textDecoration: 'underline',
                        color: 'var(--blue)',
                        fontSize: '13px',
                        cursor: 'pointer',
                    }}
                    onClick={downloadFormat}
                >
                    Download Format <i className="fa fa-download color-success"></i>
                </div>

                {isUpdateBulk && (
                    <div className="d-flex align-items-center">
                        <label className="m-0 me-2 d-flex align-items-center gap-1" style={{ color: "black" }}>
                            <input
                                type="checkbox"
                                id="eventCheckbox"
                                name="eventCheckbox"
                                checked={formData.isUpdate}
                                onChange={(e) =>
                                    setFormData({ ...formData, isUpdate: e.target.checked, mainEventCode: '' })
                                }
                            />
                            <span>Update</span>
                        </label>

                        {formData.isUpdate && (
                            <span
                                style={{
                                    minWidth: '8px',
                                    textDecoration: 'underline',
                                    color: 'var(--blue)',
                                    fontSize: '13px',
                                    cursor: 'pointer',
                                }}
                                onClick={downloadUpdateFormat}
                            >
                                Update Bulk <i className="fa fa-download color-success"></i>
                            </span>
                        )}
                    </div>
                )}
            </div>

            <div className='d-flex mb-1'>
                {Status?.length !== 0 ?
                    <>
                        <div className='text-success p-0 pt-2 m-0 fw-bold' style={{ lineHeight: '14px' }}>Success : {Status?.SuccessCount} &nbsp; &nbsp;
                            <span className='text-danger'>Error : {Status?.ErrorCount}
                                {Status?.length !== 0 && Status?.ErrorData?.length !== 0 ?
                                    <>&nbsp;<i className="fa fa-download  color-success" style={{ cursor: 'pointer' }} onClick={ErrorData}></i></>
                                    : ""}
                            </span></div>
                    </>
                    : ""}
            </div>
            {children}
        </div>
    )
}

export const InputBox = (props) => {
    let { divclassname = 'col-md-3 mb-1 cntrl-width ', renderinput = null, key = '', labelclass = 'form-label mb-0', titleInfo = '', onKeyDown = null, inputclassname = 'form-control', type = 'text', divstyle = null, inputstyle = null, inputrefs, id, label = '', value, onChange, placeholder, required } = props
    return (
        <div
            className={`${divclassname}`}
            style={divstyle}
            key={key}
        >
            {label !== '' ? <label style={{ 'whiteSpace': 'nowrap' }} className={labelclass} htmlFor={id}>{label}
                {required ? <span style={{ color: "red" }}> *</span> : <></>}
                {titleInfo && <PopupWithIcon InfoDetails={titleInfo} />}
            </label> : <></>}
            <input
                id={id}
                style={inputstyle}
                onKeyDown={onKeyDown}
                ref={ref => (inputrefs.current[id] = ref)}
                type={type}
                className={`${inputclassname}`}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                autoComplete="off"
                title={required ? 'Please fill this field.' : ''}
                {...props}
            />
            {renderinput}
        </div>
    )
}

export const InputGroupBox = (props) => {
    const { divclassname = 'col-md-3 mb-1 cntrl-width', inputclassname = 'form-control', name, id, maxLength, inputstyle, disabled, onKeyDown, onChange, onClick, pattern, type, value, placeholder, label, required, startBoxClass, startIcon, startText, handleStartButtonClick, endBoxClass, endIcon, endText, handleEndButtonClick, inputrefs } = props;

    return (
        <>
            <div className={`Input_Group ${divclassname}`}>
                {label !== "" && label && <label style={{ 'whiteSpace': 'nowrap' }} className="form-label mb-0" title={label}>{label}
                    {required && <span className="text-danger"> *</span>}</label>
                }
                <div className={`main_div active`}>
                    {(startIcon || startText) && <div className={`input_start_box arrow${startBoxClass}`} onClick={() => handleStartButtonClick()}>
                        <span className="input_start_text text-truncate px-1">
                            {startIcon && <i className={startIcon} />}{startText && <sapn className='text-truncate' title={startText}>{startText}</sapn>}
                        </span>
                    </div>}

                    <input
                        onClick={onClick}
                        className={`${inputclassname}`}
                        name={name}
                        id={id}
                        ref={ref => (inputrefs.current[id] = ref)}
                        maxLength={maxLength}
                        style={inputstyle}
                        disabled={disabled}
                        onKeyDown={onKeyDown}
                        onChange={onChange}
                        pattern={pattern}
                        type={type ? type : "text"}
                        value={value}
                        placeholder={placeholder}
                        autoComplete="off"
                    />
                    {(endIcon || endText) && <div className={`input_end_box arrow ${endBoxClass}`} onClick={() => handleEndButtonClick()}>
                        <span className="input_end_text text-truncate px-1">
                            {endIcon && <i className={`${endIcon} mx-1`} />}{endText && <sapn className='text-truncate' title={endText}>{endText}</sapn>}
                        </span>
                    </div>}
                </div>
            </div>


        </>

    )
}

export const TextAreaBox = (props) => {
    let { divclassname = 'col-md-3 mb-1 cntrl-width ', renderinput = null, key = '', rows = '3', labelclass = 'form-label', onKeyDown = null, onBlur = null, inputclassname = 'form-control', type = 'text', divstyle = null, inputstyle = null, disabled = false, inputrefs, id, label = '', value, onChange, placeholder, required } = props
    return (
        <div
            className={`${divclassname}`}
            style={divstyle}
            key={key}
        >
            {label !== '' ? <label style={{ 'whiteSpace': 'nowrap' }} className={labelclass} htmlFor={id}>{label}
                {required ? <span style={{ color: "red" }}> *</span> : <></>}
            </label> : <></>}
            <textarea
                id={id}
                style={inputstyle}
                onKeyDown={onKeyDown}
                ref={ref => (inputrefs.current[id] = ref)}
                className={`${inputclassname}`}
                rows={rows}
                value={value}
                onChange={onChange}
                disabled={disabled}
                placeholder={placeholder}
                autoComplete="off"
                onBlur={onBlur}
                title={required ? 'Please fill this field.' : ''}
                {...props}
            />
            {renderinput}

        </div>
    )
}

export const AutoCompleteBoxNew = (props) => {
    const { divclassname = 'col-md-3 mb-1 cntrl-width', onKeyDown, style, divstyle, inputstyle, inputrefs, maxLength, label = '', nextFocus = ''
        , placeholder, required, value, autocompleteType = '', contextKey = '', contextKey2 = '', contextKey3 = '', contextKey4 = '', contextKey5 = '', renderinput = null,
        Options, onfocusevent = false, isLocalOption = false, ...restProps } = props;

    const { id, multiple = false } = restProps

    const autoCompleteTimeoutRef = useRef(null);
    const [autoCompleteOptions, setAutoCompleteOptions] = useState([]);
    const [inputValue, setInputValue] = useState(value);
    useEffect(() => {
        setInputValue(value);
    }, [value]);

    const commonData = CommonApiData()
    let Data = {
        "authToken": commonData.AuthToken,
        "loginToken": commonData.LoginToken,
        "userCode": commonData.UserCode,
    };
    const handleAutoCompleteChange = (event, prefix) => {
        if (isLocalOption) {
            setAutoCompleteOptions(Options ? Options : []);
        } else {
            if (autoCompleteTimeoutRef.current) {
                clearTimeout(autoCompleteTimeoutRef.current);
            }
            autoCompleteTimeoutRef.current = setTimeout(async () => {
                const autoOptions = await FetchAutoCompleteData(Data, prefix, autocompleteType, contextKey, contextKey2, contextKey3, contextKey4, contextKey5);
                setAutoCompleteOptions(autoOptions ? autoOptions : []);
            }, autoCompleteDelay);
        }
    };

    const handleKeyDown = (event, currentKey) => { //auto focus on next input
        if (event.key === 'Enter') {
            event.preventDefault(); // Prevent form submission
            if (inputrefs && inputrefs.current && inputrefs.current !== undefined) {
                const keys = Object.keys(inputrefs.current);
                const currentIndex = keys.indexOf(currentKey);
                const nextIndex = (currentIndex + 1) % keys.length;
                let nextKey = keys[nextIndex];
                if (nextFocus && nextFocus !== "" && nextFocus !== undefined) {
                    nextKey = nextFocus;
                }
                if (inputrefs.current[nextKey]) {
                    inputrefs.current[nextKey].focus();
                }
            }
        }
    };

    return (
        <div
            className={`${divclassname}`}
            style={style || divstyle}
        >
            {label === '' ? '' :
                <label className="form-label mb-0" htmlFor={id}>{label || ''}
                    {required ? <span style={{ color: "red" }}> *</span> : <></>}
                </label>
            }
            <Autocomplete
                value={inputValue}
                freeSolo
                multiple={multiple}
                autoComplete
                autoSelect
                autoHighlight={inputValue ? false : true} // auto highlight first option
                selectOnFocus={true} // auto select all input text like jquery select
                includeInputInList
                filterOptions={(x) => x} // for accepting every input like (.)
                options={autoCompleteOptions}
                isOptionEqualToValue={(option, value) => multiple && option === value} // auto select option when set value from state
                onInputChange={
                    (event, newInputValue, reason) => {
                        if (reason && newInputValue && reason === 'input') {
                            handleAutoCompleteChange(event, newInputValue);
                        }
                        else {
                            if (autoCompleteOptions) {
                                setAutoCompleteOptions([]);
                            }
                        }
                    }}
                onClose={(event, reason) => {
                    if (autoCompleteOptions) {
                        setAutoCompleteOptions([]);

                    }
                }}
                onOpen={(event) => {
                    if (onfocusevent) {
                        handleAutoCompleteChange(event, '.');
                    }
                }}
                openOnFocus={true}
                title={required ? 'Please fill this field.' : ''}
                renderInput={(params) => <TextField
                    {...params}
                    onInput={(e) => {
                        const { value } = e.target;
                        if (value.length > maxLength) {
                            e.target.value = value.slice(0, maxLength);  //for max length of input
                        }
                    }}
                    inputRef={ref => (inputrefs.current[id] = ref)}
                    sx={inputstyle}
                    placeholder={placeholder}
                    onKeyDown={onKeyDown}
                    autoComplete="off"
                    required={required}
                />}
                {...restProps}
            />
            {renderinput}
        </div>
    )
}
export const AutoCompleteBoxNumeric = (props) => {
    const { divclassname = 'col-md-3 mb-1 cntrl-width', onKeyDown, style, divstyle, inputstyle, inputrefs, maxLength, label = '', nextFocus = ''
        , placeholder, required, value, autocompleteType = '', contextKey = '', contextKey2 = '', contextKey3 = '', contextKey4 = '', contextKey5 = '', renderinput = null,
        Options, onfocusevent = false, isLocalOption = false, ...restProps } = props;

    const { id, multiple = false } = restProps

    const autoCompleteTimeoutRef = useRef(null);
    const [autoCompleteOptions, setAutoCompleteOptions] = useState([]);
    const [inputValue, setInputValue] = useState(value);
    useEffect(() => {
        setInputValue(value);
    }, [value]);

    const commonData = CommonApiData()
    let Data = {
        "authToken": commonData.AuthToken,
        "loginToken": commonData.LoginToken,
        "userCode": commonData.UserCode,
    };
    const handleAutoCompleteChange = (event, prefix) => {
        if (isLocalOption) {
            setAutoCompleteOptions(Options ? Options : []);
        } else {
            if (autoCompleteTimeoutRef.current) {
                clearTimeout(autoCompleteTimeoutRef.current);
            }
            autoCompleteTimeoutRef.current = setTimeout(async () => {
                const autoOptions = await FetchAutoCompleteData(Data, prefix, autocompleteType, contextKey, contextKey2, contextKey3, contextKey4, contextKey5);
                setAutoCompleteOptions(autoOptions ? autoOptions : []);
            }, autoCompleteDelay);
        }
    };

    const handleKeyDown = (event, currentKey) => { //auto focus on next input
        if (event.key === 'Enter') {
            event.preventDefault(); // Prevent form submission
            if (inputrefs && inputrefs.current && inputrefs.current !== undefined) {
                const keys = Object.keys(inputrefs.current);
                const currentIndex = keys.indexOf(currentKey);
                const nextIndex = (currentIndex + 1) % keys.length;
                let nextKey = keys[nextIndex];
                if (nextFocus && nextFocus !== "" && nextFocus !== undefined) {
                    nextKey = nextFocus;
                }
                if (inputrefs.current[nextKey]) {
                    inputrefs.current[nextKey].focus();
                }
            }
        }
    };

    return (
        <div
            className={`${divclassname}`}
            style={style || divstyle}
        >
            {label === '' ? '' :
                <label className="form-label mb-0" htmlFor={id}>{label || ''}
                    {required ? <span style={{ color: "red" }}> *</span> : <></>}
                </label>
            }
            <Autocomplete
                value={inputValue}
                freeSolo
                multiple={multiple}
                autoComplete
                autoSelect
                autoHighlight={inputValue ? false : true} // auto highlight first option
                selectOnFocus={true} // auto select all input text like jquery select
                includeInputInList
                filterOptions={(x) => x} // for accepting every input like (.)
                options={autoCompleteOptions}
                isOptionEqualToValue={(option, value) => multiple && option === value} // auto select option when set value from state
                onInputChange={
                    (event, newInputValue, reason) => {
                        if (reason && newInputValue && reason === 'input') {
                            handleAutoCompleteChange(event, newInputValue);
                        }
                        else {
                            if (autoCompleteOptions) {
                                setAutoCompleteOptions([]);
                            }
                        }
                    }}
                onClose={(event, reason) => {
                    if (autoCompleteOptions) {
                        setAutoCompleteOptions([]);

                    }
                }}
                onOpen={(event) => {
                    if (onfocusevent) {
                        handleAutoCompleteChange(event, '.');
                    }
                }}
                openOnFocus={true}
                title={required ? 'Please fill this field.' : ''}
                renderInput={(params) => (
                    <TextField
                        {...params}
                        onInput={(e) => {
                            const { value } = e.target;
                            const numericValue = value.replace(/[^0-9]/g, '');
                            if (value !== numericValue) {
                                e.target.value = numericValue;
                            }
                            if (numericValue.length > maxLength) {
                                e.target.value = numericValue.slice(0, maxLength);
                            }
                        }}
                        inputRef={(ref) => (inputrefs.current[id] = ref)}
                        sx={inputstyle}
                        placeholder={placeholder}
                        onKeyDown={onKeyDown}
                        autoComplete="off"
                    />
                )}

                {...restProps}
            />
            {renderinput}
        </div>
    )
}

export const handleFileUploader = (file, fileTypes, setFormData, formData, Photo, PhotoExt, PhotoName, setImgRead, imgRead, imgPropName, maxFileSizeAllow = 2) => {
    const isSizeLimitEnabled = Number(maxFileSizeAllow) > 0;
    if (!file) return;
    if (isSizeLimitEnabled) {
        const maxSizeInBytes = Number(maxFileSizeAllow) * 1024 * 1024;
        if (file.size > maxSizeInBytes) {
            NotificationSound('error', `File size should not exceed ${maxFileSizeAllow}MB`, '');
            return;
        }
    }




    let extArr = file.name.split(".");
    if (fileTypes.includes(extArr[extArr.length - 1]) === true) {
        console.log("chalega --------")
        if (file) {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => {
                const img = reader.result;
                setImgRead && setImgRead({ ...imgRead, [imgPropName]: img });
                let logo = reader.result.split(',')[1];
                setFormData({
                    ...formData,
                    [Photo]: logo,
                    [PhotoExt]: extArr[1],
                    [PhotoName]: extArr[0]
                })
            };
        }
    } else {
        // If the file extension is not valid, display an error message
        NotificationSound('error', 'Please Upload Valid File.!')
    }
};


export const AutoCompleteBox = (props) => {
    const { setOptions, ...restProps } = props;

    const { divclassname = 'col-md-3 mb-1 cntrl-width', onKeyPress, onKeyDown, style, divstyle, inputstyle, inputrefs, maxLength, id, label = '', options, inputValue, onInputChange, placeholder, required } = restProps

    return (
        <div
            className={`${divclassname}`}
            style={style || divstyle}
        >
            {label === '' ? '' :
                <label className="form-label mb-0" htmlFor={id}>{label || ''}
                    {required ? <span style={{ color: "red" }}> *</span> : <></>}
                </label>
            }
            <Autocomplete
                freeSolo
                value={inputValue}
                inputValue={inputValue}
                onInputChange={onInputChange}
                filterOptions={(x) => x}
                options={options ? options : []}
                onClose={(event, reason) => {
                    if (setOptions) {
                        setOptions([]);
                    }
                }}
                autoHighlight={true}
                selectOnFocus={true}
                title={required ? 'Please fill this field.' : ''}
                renderInput={(params) => <TextField
                    {...params}
                    onInput={(e) => {
                        const { value } = e.target;
                        if (value.length > maxLength) {
                            e.target.value = value.slice(0, maxLength);
                        }
                    }}
                    inputRef={ref => (inputrefs.current[id] = ref)}
                    sx={inputstyle}
                    placeholder={placeholder}
                    onKeyPress={onKeyPress}
                    onKeyDown={onKeyDown}
                    autoComplete="off"
                />}
                {...restProps}
            />
        </div>
    )
}

export const DateBox = (props) => {
    const { divclassname = 'col-md-3 mb-1 cntrl-width', datepikerclass = '', labelstyle, style, inputstyle, label = '', onKeyDown, selected, placeholder, id, inputrefs, onChange, required } = props
    const validDateInput = function (e) {
        e.target.value = "";
    };
    return (
        <div
            className={`${divclassname}`}
            style={style}
        >
            {label === '' ? '' :
                <label className="form-label mb-0" style={labelstyle}>{label}
                    {required ? <span style={{ color: "red" }}> *</span> : <></>}

                </label>
            }
            <DatePicker
                className={`form-control input-fields ${datepikerclass}`}
                style={inputstyle}
                dateFormat="dd-MMM-yyyy"
                placeholderText={placeholder}
                selected={selected}
                ref={ref => (inputrefs.current[id] = ref?.input)}
                onKeyDown={onKeyDown}
                // inputrefs={inputrefs.current[id]}
                //isClearable={true}
                //selectsRange={true}
                //monthsShown={3 }
                // onMonthChange={() => { }}
                showYearDropdown={true}
                showMonthDropdown={true}
                //  selectsStart={true }
                //inline={true }
                //showIcon={true }
                //autoFocus={true }
                //closeOnScroll={true}
                // showFullMonthYearPicker={true }
                //  showTwoColumnMonthYearPicker={true }
                // onDayMouseEnter
                // focusSelectedMonth={true }
                //todayButton={true }
                onChangeRaw={(e) => validDateInput(e)}
                yearDropdownItemNumber={100}
                scrollableYearDropdown={true}
                preventOpenOnFocus={true}
                onChange={onChange}
                autoComplete="off"
                title={required ? 'Please fill this field.' : ''}
                {...props}
            />
        </div>
    )
}

export const DateBox1 = (props) => {
    const {
        divclassname = 'col-md-3 mb-1 cntrl-width',
        datepikerclass = '',
        labelstyle,
        style,
        inputstyle,
        label = '',
        onKeyDown,
        selected,
        placeholder,
        id,
        inputrefs,
        onChange,
        required,
    } = props;

    const [isOpen, setIsOpen] = useState(false);

    const validDateInput = (e) => {
        e.target.value = '';
    };

    return (
        <div className={`${divclassname}`} style={style}>
            {label && (
                <label className="form-label mb-0" style={labelstyle}>
                    {label}
                    {required && <span style={{ color: 'red' }}> *</span>}
                </label>
            )}
            <DatePicker
                className={`form-control input-fields ${datepikerclass}`}
                style={inputstyle}
                dateFormat="dd-MMM-yyyy"
                placeholderText={placeholder}
                selected={selected}
                ref={(ref) => (inputrefs.current[id] = ref?.input)}
                onKeyDown={onKeyDown}
                showYearDropdown={true}
                showMonthDropdown={true}
                open={isOpen}
                onFocus={() => setIsOpen(true)} // Open on focus
                onBlur={() => setIsOpen(false)} // Close on clicking outside
                onChangeRaw={(e) => validDateInput(e)}
                yearDropdownItemNumber={100}
                scrollableYearDropdown={true}
                preventOpenOnFocus={true} // Prevent default behavior
                onChange={(date) => {
                    setIsOpen(false); // Close on date selection
                    onChange(date);
                }}
                autoComplete="off"
                title={required ? 'Please fill this field.' : ''}
                {...props}
            />
        </div>
    );
};

export const SelectInputBox = (props) => {
    const { divclassname = 'col-md-3 mb-1 cntrl-width', inputclassname = '', onKeyDown, divstyle, inputstyle, inputrefs, id, label = '', value = '', onChange, children, required = false } = props
    return (
        <div
            className={` ${divclassname}`}
            style={divstyle}
        >
            {label === '' ? '' :
                <label className="form-label mb-0" htmlFor={id}>{label || 'Branch'}
                    {required ? <span style={{ color: "red" }}> *</span> : <></>}
                </label>}
            <select
                id={id}
                className={`form-select ${inputclassname}`}
                style={inputstyle}
                onKeyDown={onKeyDown}
                ref={ref => (inputrefs.current[id] = ref)}
                value={value}
                onChange={onChange}
                title={required ? 'Please select an item in the list.' : ''}
                autoComplete="off"
                {...props}
            >
                {children}
            </select>
        </div>
    )
}

export const Switch = (props) => {
    const { id, checked = false, inputrefs, onKeyDown, label, extraclassname = 'form-check form-switch ps-4  mt-3 ', onChange, divclassname = 'col-md-3 mb-1  cntrl-width' } = props
    return (
        <div className={` ${divclassname}`} key={`checkin${id}`}>
            <div className={`${extraclassname}`} >
                <input
                    className="form-check-input"
                    type="checkbox"
                    id={id}
                    checked={checked}
                    onChange={onChange}
                    onKeyDown={onKeyDown}
                    ref={ref => (inputrefs.current[id] = ref)}
                    {...props}
                />
                <label className="form-check-label ms-2 me-2" htmlFor={id}>{label}</label>
            </div>
        </div>
    )
}

export const CheckBoxInput = (props) => {
    const { id, checked = false, maindivclassname = 'col-md-4 col-lg-3 col-6 mb-1 cntrl-width', divclassname = `form-check form-switch ps-4 ps-md-5 mt-3`, labelclassname = "form-check-label ms-2", inputrefs, onKeyDown, label = '', onChange } = props
    return (
        <div className={maindivclassname} key={`checkin${id}`}>
            <div className={divclassname}>
                <input
                    className=""
                    type="checkbox"
                    id={id}
                    checked={checked}
                    onChange={onChange}
                    onKeyDown={onKeyDown}
                    ref={ref => (inputrefs.current[id] = ref)}
                    {...props}
                />
                {label !== '' && <label className={labelclassname} htmlFor={id}>{label}</label>}
            </div>
        </div>
    )
}

export const MessageBoxAlert = React.memo(({ Msg = '', clearMessage, Status, uniqueId }) => {
    const audio = useMemo(() => new Audio(Status !== 'SUCCESS' ? './Sound/Error.mp3' : './Sound/Success.mp3'), [Status]);

    const handleClearMessage = useCallback(() => {
        clearMessage();
    }, [clearMessage]);
    let enableNotificationSound = false;
    if (GetSession('localStorage', 'enableNotificationSound') === 'true') {
        enableNotificationSound = true;
    }
    else if (GetSession('localStorage', 'enableNotificationSound') === null) {
        enableNotificationSound = true;
    }
    if (Msg !== '' && uniqueId) {
        if (enableNotificationSound) {

            audio.play();
        }
    }

    return (
        <>
            {Msg === '' ? '' :
                <div className='container-fluid p-0 m-0 pt-1 '>
                    <div className='col-md-12 col-lg-12 col-12 px-3 py-2 rounded' style={{ background: Status !== 'SUCCESS' ? '#ff7070' : '#68d95b96', color: '#172b64', fontWeight: '500' }}>
                        {Msg}
                        <span style={{ float: 'right', cursor: 'pointer' }} onClick={handleClearMessage}>X</span>
                    </div>
                </div>
            }
        </>
    );
});


export const TimeBox = (props) => {
    let { divclassname = 'col-md-3 mb-1 cntrl-width ', key = '', hideclock = true, labelclass = 'form-label', inputstyle, onKeyDown = null, inputclassname = '', divstyle = null, inputrefs, id, label = '', value, onChange, placeholder, required } = props

    const findFirstEnabledVisibleInput = (parent) => {
        if (!parent) return null;
        const isVisible = (elem) => !!(elem.offsetWidth || elem.offsetHeight || elem.getClientRects().length);
        const inputs = parent.querySelectorAll('input');
        for (let input of inputs) {
            if (!input.disabled && isVisible(input)) {
                return input;
            }
        }
        return null;
    };

    return (
        <div
            className={`${divclassname}`}
            style={divstyle}
        >
            {label !== '' ? <label style={{ 'whiteSpace': 'nowrap' }} className={labelclass} htmlFor={id}>{label}
                {required ? <span style={{ color: "red" }}> *</span> : <></>}
            </label> : <></>}
            <div
                ref={ref => {
                    const firstEnabledVisibleInput = findFirstEnabledVisibleInput(ref);
                    inputrefs.current[id] = firstEnabledVisibleInput;
                }}
                className='TimeBox'
                key={key}
            >
                <ReactTimePicker
                    value={value}
                    style={inputstyle}
                    onChange={onChange}
                    format="HH:mm"
                    clockIcon=''
                    placeholder={placeholder}
                    disableClock={hideclock}
                    autoComplete="off"
                    title={required ? 'Please fill this field.' : ''}
                    id={id}
                    onKeyDown={onKeyDown}
                    className={`form-control ${inputclassname}`}
                    {...props}
                />

            </div>
        </div>
    )
}

export const DragComponent = (paperProps) => (
    <Draggable
        handle="#alert-dialog-title"
        cancel={'[class*="MuiDialogContent-root"]'}
    >
        <div
            {...paperProps}
            style={{
                backgroundColor: 'white',
                boxShadow: 'none',
                minWidth: '400px',
                ...paperProps.style
            }}
        />
    </Draggable>
);

export const LineChartComponent = ({ Data = [], onClickHandler, width, height, showLegend = true }) => {
    let displayData = Data && Data.length > 0 ? Data.map(item => ({
        ...item,
        amount: Number(item.amount),
    })) : [];
    return <LineChart
        width={width} height={height}
        data={displayData}
        margin={{
            top: 15,
            right: 25,
            left: 0,
            bottom: 15,
        }}
        onClick={onClickHandler}
    >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis
            dataKey="title"
            tick={{ fontSize: 14 }}
            interval={0}
            angle={-25}
            textAnchor="end"
        />
        <YAxis tick={{ fontSize: 8 }} />
        <Tooltip />
        {showLegend && <Legend />}
        <Line dataKey="amount" stroke="#82ca9d" />
    </LineChart>
}