import React from 'react';

const PaymentForm = ({ paymentResponse, handlePayment, formRef }) => {

    //// Ensure that paymentResponse is an object and has the required properties
    //if (!paymentResponse || typeof paymentResponse !== 'object') {
    //    return <div>Error: No payment response data available.</div>;
    //}

    //const calculateHash = (params) => {
    //    const concatenatedParams = [
    //        params.mid,
    //        'order1234',
    //        params.mrrn,
    //        params.txnDateTime + '.763',
    //        params.currCode,
    //        params.amount,
    //        params.name,
    //        'hi.shivam@gmail.com',
    //        params.mobile,
    //        'SS112233'
    //    ].join('|');

    //    return CryptoJS.SHA512(concatenatedParams).toString(CryptoJS.enc.Hex);
    //};
    return (
        <form
            ref={formRef}
            action={paymentResponse.paymentUrl}
            method="post"
        >
            <input type="hidden" name="mid" value={paymentResponse.mid || ''} />
            <input type="hidden" name="orderId" value={paymentResponse.orderId || ''} />
            <input type="hidden" name="mrrn" value={paymentResponse.mrrn || ''} />
            <input type="hidden" name="txnDateTime" value={paymentResponse.txnDateTime || ''} />
            <input type="hidden" name="currCode" value={paymentResponse.currCode || ''} />
            <input type="hidden" name="amount" value={paymentResponse.amount || ''} />
            <input type="hidden" name="name" value={paymentResponse.name || ''} />
            <input type="hidden" name="email" value={paymentResponse.email || ''} />
            <input type="hidden" name="mobile" value={paymentResponse.mobile || ''} />
            <input type="hidden" name="surl" value={paymentResponse.surl || ''} />
            <input type="hidden" name="furl" value={paymentResponse.furl || ''} />
            <input type="hidden" name="metaData" value={paymentResponse.metaData || ''} />
            <input type="hidden" name="udf1" value={paymentResponse.udf1 || ''} />
            <input type="hidden" name="udf2" value={paymentResponse.udf2 || ''} />
            <input type="hidden" name="udf3" value={paymentResponse.udf3 || ''} />
            <input type="hidden" name="udf4" value={paymentResponse.udf4 || ''} />
            <input type="hidden" name="udf5" value={paymentResponse.udf5 || ''} />
            <input type="hidden" name="udf6" value={paymentResponse.udf6 || ''} />
            <input type="hidden" name="udf7" value={paymentResponse.udf7 || ''} />
            <input type="hidden" name="udf8" value={paymentResponse.udf8 || ''} />
            <input type="hidden" name="udf9" value={paymentResponse.udf9 || ''} />
            <input type="hidden" name="udf10" value={paymentResponse.udf10 || ''} />
            {/*<input type="hidden" name="hash" value={calculateHash(paymentResponse, 'test_secret_key_12345')} />*/}
            <input type="hidden" name="hash" value={paymentResponse.hash} />
           
            {/*<button type="submit"*/}
            {/*    onClick={handlePayment}*/}
            {/*    className="btn btn-rounded btn-success">*/}
            {/*    <span className=" text-white me-2">*/}
            {/*        <i className="fa fa-credit-card" />*/}
            {/*    </span>{"Make Payment"}</button>*/}
        </form>
    );
};

export default PaymentForm;
