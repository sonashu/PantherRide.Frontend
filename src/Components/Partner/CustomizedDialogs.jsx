import CloseIcon from '@mui/icons-material/Close';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import { styled } from '@mui/material/styles';
import * as React from 'react';
import { initializeFilterData } from '../../CommonComponents/CustomHooks';
import { Table } from '../../CommonComponents/Table';

const BootstrapDialog = styled(Dialog)(({ theme }) => ({
    '& .MuiDialogContent-root': { padding: theme.spacing(2) },
    '& .MuiDialogActions-root': { padding: theme.spacing(1) },
}));

export default function CustomizedDialogs({ buttonText = "Open dialog", tableProps, open, setOpen, setFilterData, filterData,setSortConfig }) {
   

    const handleClickOpen = () => setOpen(true);
    const handleClose = () => {
        setOpen(false);
        setFilterData(initializeFilterData);
        setSortConfig({ SortColumn: null, SortOrder: null })
    }

    return (
        <>
            <button className=" btn btn-rounded btn-primary" onClick={handleClickOpen}>
                <span className="text-white me-1"> <i className="fa-solid fa-file me-1"></i> {buttonText} </span>
            </button>

            <BootstrapDialog
                onClose={handleClose}
                aria-labelledby="customized-dialog-title"
                open={open}
                maxWidth="lg"
                fullWidth
            >
                <DialogTitle sx={{ m: 0, p: 2 }} id="customized-dialog-title">
                    Vehicle Table
                    <IconButton
                        aria-label="close"
                        onClick={handleClose}
                        sx={(theme) => ({
                            position: 'absolute',
                            right: 8,
                            top: 8,
                            color: theme.palette.grey[500],
                        })}
                    >
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>

                <DialogContent dividers>
                    {tableProps && <Table {...tableProps} filterData={filterData} />}
                </DialogContent>
            </BootstrapDialog>
        </>
    );
}
