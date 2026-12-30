import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Modal } from "react-bootstrap";
import { useLocation } from "react-router-dom";
const Send = () => {
    const [showModal, setShowModal] = useState(true);
    const location = useLocation();
    const navigate = useNavigate();
    const phoneNumber = location.state?.phone_number;
    const name = location.state?.name;
    const [smsHref, setsmsHref] = useState(`sms:${phoneNumber}?body=${encodeURIComponent(`Hey ${name} Your Order Has Been Completed`)}`)
    const messageRef = useRef(null);
    const handleTextChange = () => {
        setsmsHref(
            `sms:${phoneNumber}?body=${encodeURIComponent(messageRef.current.value)}`
        );
    };
      const handleClose = () => {
        setShowModal(false);
        navigate("/Dashboard");
    };
    return (
        <div className="container-fluid">
            <div className="container">
                <Modal show={showModal} onHide={handleClose} centered>
                    <Modal.Header closeButton>
                        <Modal.Title>Send Order Confirmation To Customer</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <form>
                            <div className="d-flex justify-content-center align-items-center gap-3">
                                <textarea ref={messageRef} type="text" className="form-control" defaultValue={`Hey ${name} Your Order Has Been Completed`} onChange={handleTextChange}></textarea>
                                <a href={smsHref} className="btn btn-success" onClick={()=>{setTimeout(handleClose,500)}}>Send</a>
                            </div>
                        </form>
                    </Modal.Body>
                </Modal>
            </div>
        </div>
    )
}
export default Send;