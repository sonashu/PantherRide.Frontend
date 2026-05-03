import { FormButton, InputBox } from "../../CommonComponents/InputBox";
import { useEffect } from "react";
import { convertToNumber } from "../../CommonComponents/CustomHooks";
import AddBoxRoundedIcon from '@mui/icons-material/AddBoxRounded';
import DeleteRoundedIcon from '@mui/icons-material/DeleteRounded';

const AccessoryList = ({ handleSubmit, handleBack, accessoriesListForm, setAccessoriesListForm, inputrefs }) => {

    useEffect(() => {
        inputrefs?.current['txtItemCode0']?.focus();
    }, []);

  
    const addNewAccessory = () => {
        setAccessoriesListForm(prev => [
            ...prev,
            { itemCode: "", itemQuantity: "" }
        ]);
    };


    const deleteAccessory = (index) => {
        setAccessoriesListForm(prev =>
            prev.filter((_, i) => i !== index)
        );
    };



    const handleChange = (index, field, value) => {
        setAccessoriesListForm(prev =>
            prev.map((item, i) =>
                i === index ? { ...item, [field]: value } : item
            )
        );
    };



    const handleClear = () => {
        setAccessoriesListForm([
            { itemCode:"", itemQuantity: "" }
        ]);
        inputrefs.current['txtItemCode0']?.focus();
        setTimeout(() => {
            inputrefs.current[`txtItemCode${accessoriesListForm[0]?.id}`]?.focus();
        }, 0);
    };

    return (
        <div className="card-body">
            <div className="row">

                {accessoriesListForm.map((item, index) => (
                    <div className="row w-100 align-items-end" key={index}>

                        <InputBox
                            label="Item Code"
                            placeholder="Item Code"
                            required
                            inputrefs={inputrefs}
                            id={`txtItemCode${index}`}
                            value={item.itemCode ?? ""}
                            onChange={e => handleChange(index, "itemCode",  convertToNumber(e.target.value))}
                            onKeyDown={e => {
                                if (e.key === "Enter") {
                                    inputrefs.current[`txtItemQuantity${index}`]?.focus();
                                }
                            }}
                        />

                        <InputBox
                            required
                            label="Item Quantity"
                            placeholder="Item Quantity"
                            inputrefs={inputrefs}
                            id={`txtItemQuantity${index}`}
                            value={item.itemQuantity ?? ""}
                            onChange={e =>
                                handleChange(index, "itemQuantity", convertToNumber(e.target.value))
                            }
                            onKeyDown={e => {
                                if (e.key === "Enter") {
                                    const nextIndex = index + 1;
                                    if (accessoriesListForm[nextIndex]) {
                                        inputrefs.current[`txtItemCode_${nextIndex}`]?.focus();
                                    } else {
                                        e.preventDefault();
                                        inputrefs.current['btnSave'].focus();
                                    }
                                }
                            }}
                        />


                        <div className="col-md-3 d-flex gap-2 mb-2">
                            {accessoriesListForm.length > 1 && (
                                <DeleteRoundedIcon
                                    sx={{ cursor: 'pointer' }}
                                    onClick={() => deleteAccessory(index)}
                                />
                            )}

                            {index === accessoriesListForm.length - 1 && (
                                <AddBoxRoundedIcon
                                    sx={{ cursor: 'pointer', fontSize: '1.6rem' }}
                                    onClick={addNewAccessory}
                                />
                            )}
                        </div>

                    </div>
                ))}

                <div className="d-flex justify-content-between align-items-center mt-3">

                    <button type="button" onClick={handleClear} className="btn btn-rounded btn-danger"><span className="text-white me-2"><i className="fa-solid fa-arrow-rotate-left"></i>
                    </span>Reset</button>

                    <FormButton
                        Reset={false}
                        handleButton={() => {
                            handleBack("BatteryDetail");
                        }}
                        btn={true}
                        buttonLogo="fa fa-arrow-left"
                        buttonText="Back"
                        id="btnSave"
                        handleSubmit={() => {
                            handleSubmit("AdditionalDocuments"); 
                        }}
                        inputrefs={inputrefs}
                        Export={false}
                        saveicon="fa fa-arrow-right"
                        savetext="Next"
                        handleExport={false}
                    />

                </div>

            </div>
        </div>
    );
};

export default AccessoryList;
