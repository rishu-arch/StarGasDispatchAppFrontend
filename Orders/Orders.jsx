import { useEffect, useState, useRef } from "react";
import { getOrders } from "../Store/dispatchOrdersSlice.js";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getGases } from "../Store/gasSlice.js";
import { useMemo } from "react";
import { Modal, Button } from 'react-bootstrap'
import { getOrderById, changeStatus, getOrdersByCount } from "../Store/dispatchOrdersSlice.js";
import { toast } from "react-toastify";
const Orders = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const orders = useSelector((state) => state.DispatchGetOrders);
    const gases = useSelector((state) => state.gasForm);
    const [startDate, setStartDate] = useState("");
    const [appliedDate, setAppliedDate] = useState("");
    const [pageNum, setPageNum] = useState(5);
    const latestOrderRef = useRef(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [inputState, setInputState] = useState({})
    const [open, setIsOpen] = useState(false)
    const allOrders = orders?.order || [];
    const [gasDropdownValue, setGasDropdownValue] = useState(null);
    const [id, setId] = useState(0);
    const [statusDropdownValue, setStatusDropdownValue] = useState(null)
    const [status, setStatus] = useState(null);
    const [itemIndex, setItemIndex] = useState(null)
    // 1. Format today's date safely (avoiding Temporal Dead Zone error)
    const maxDate = new Date().toLocaleDateString("en-CA"); // Returns "YYYY-MM-DD" in local time
    const date = new Date().toLocaleDateString("en-IN");
    // 2. Fetch initial data
    useEffect(() => {
        dispatch(getOrders());
        dispatch(getGases());
        dispatch(getOrdersByCount())
    }, [dispatch]);
    // 3. Filter orders by date
    const filteredOrders = useMemo(() => {
        if (!appliedDate) return allOrders;

        return allOrders.filter((x) => {
            const orderDate = new Date(x.from_date).toLocaleDateString("en-CA");
            return orderDate >= appliedDate && orderDate <= maxDate;
        });
    }, [allOrders, appliedDate, maxDate]);

    // 4. Pagination calculations
    const ordersByInput = useMemo(() => {
        if (Object.keys(inputState).length === 0) return filteredOrders;
        return filteredOrders.filter((x) => (
            Object.entries(inputState).every(([key, value]) => {
                if (!value) return true;
                const orderval = x[key] ?? x.xInside?.[key]
                return String(orderval ?? "").toLowerCase().includes(value.toLowerCase())
            })
        ))
    }, [inputState, filteredOrders])
    const ordersByDropdown = useMemo(() => {
        if (!gasDropdownValue && !statusDropdownValue) return ordersByInput
        if (gasDropdownValue) {
            return ordersByInput.filter((x) => (
                gasDropdownValue ? x.xInside.gas === gasDropdownValue : []
            ))
        }
        else {
            return ordersByInput.filter((x) => (
                statusDropdownValue ? x.status === statusDropdownValue : []
            ))
        }
    }, [gasDropdownValue, filteredOrders, ordersByInput, statusDropdownValue])
    const totalOrdersCount = ordersByDropdown.length;
    const totalPages = pageNum === "All" ? 1 : Math.max(1, Math.ceil(totalOrdersCount / pageNum));
    const safeCurrentPage = Math.min(currentPage, totalPages);

    const startIndex = pageNum === "All" ? 0 : (safeCurrentPage - 1) * pageNum;
    const lastIndex = pageNum === "All" ? totalOrdersCount : startIndex + pageNum;
    const visibleOrders = pageNum === "All"
        ? ordersByDropdown
        : ordersByDropdown.slice(startIndex, lastIndex);

    // 5. Table headers & constants
    const excludeKeys = ["orders", "id", "client_id", "xInside", "itemIndex", "statusOfOrder"];
    const totalHeaders = useMemo(() => {
        if (!allOrders[0]) return [];
        const mainHeaders = Object.keys(allOrders[0]).filter((key) => !excludeKeys.includes(key) && key !== "status");
        const subHeaders = allOrders[0]?.xInside ? Object.keys(allOrders[0].xInside).filter((key) => !excludeKeys.includes(key)) : []
        return [...mainHeaders, ...subHeaders];
    }, [allOrders]);
    const pages = [5, 10, 20, "All"];
    const statusWithNames = ["pending", "completed"];
    // 6. Clean event handlers
    const firstClick = () => setCurrentPage(1);
    const lastClick = () => setCurrentPage(totalPages);
    const nextClick = () => setCurrentPage((prev) => Math.min(prev + 1, totalPages));
    const prevClick = () => setCurrentPage((prev) => Math.max(prev - 1, 1));

    const onChange = (e) => {
        setCurrentPage(1);
        setPageNum(e.target.value === "All" ? "All" : Number(e.target.value));
    };
    useEffect(() => {
        const interval = setInterval(() => {
            dispatch(getOrders())
        }, 5000);
        return () => clearInterval(interval)
    }, [dispatch])
    useEffect(() => {
        if (!allOrders.length) return;
        const maxOrderId = Math.max(...allOrders.map((o) => Number(o.id) || 0))
        if (latestOrderRef.current === null) {
            latestOrderRef.current = maxOrderId;
            return;
        }
        if (maxOrderId > latestOrderRef.current) {
            latestOrderRef.current = maxOrderId;
            const newOrder = allOrders.find((o) => Number(o.id) === maxOrderId)
            toast.info(`New Order From ${newOrder?.name || "Customer"}`,{
                autoClose:false,
            })
            try {
                const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                const osc = audioCtx.createOscillator();
                osc.type = "sine";
                osc.frequency.setValueAtTime(880, audioCtx.currentTime);
                osc.connect(audioCtx.destination);
                osc.start();
                osc.stop(audioCtx.currentTime + 0.25);
            } catch (e) { }
        }
    }, [allOrders])
    const dateChange = (e) => {
        const val = e.target.value;
        if (!val) {
            setStartDate("");
            setAppliedDate("");
            setCurrentPage(1);
        } else if (val <= maxDate) {
            setStartDate(val);
        }
    };

    const orderChangeByDate = (e) => {
        e.preventDefault();
        setAppliedDate(startDate);
        setCurrentPage(1);
    };
    const inputChange = (e) => {
        if (e.key === "Enter") {
            const { name, value } = e.target;
            setInputState((prev) => ({ ...prev, [name]: value }))
            setCurrentPage(1)
        }
    }
    const dropdownChange = (e) => {
        setGasDropdownValue(e.target.value)
    }
    const dropdownStatusChange = (e) => {
        setStatusDropdownValue(e.target.value)
    }
    const modalOpen = (order) => {
        setId(order.id)
        setIsOpen(true);
        setItemIndex(order.itemIndex);
        setStatus(order.status || "")
        dispatch(getOrderById(order.id))
    }
    const statusOnSubmit = (e) => {
        e.preventDefault()
        toast.promise(
            dispatch(changeStatus({ status, id, itemIndex }))
                .unwrap()
                .then(() => {
                    dispatch(getOrders())
                    setIsOpen(false)
                    navigate("/Dashboard")
                }),
            {
                pending: 'updating Status...',
                success: `Status has been Changed`,
                error: {
                    render({ data }) {
                        return data?.message || 'Failed to save data.';
                    }
                }
            }
        )
    }
    return (
        <div className="container-fluid">
            <div className="container">
                <Modal show={open} onHide={() => setIsOpen(false)} centered>
                    <Modal.Header closeButton>
                        <Modal.Title>Edit Order</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <form onSubmit={statusOnSubmit}>
                            <div className="d-flex justify-content-center align-items-center gap-3">
                                <label className="control-label">Status</label>
                                <div className="col-4">
                                    <select
                                        className="form-select"
                                        value={status || ""}
                                        onChange={(e) => setStatus(e.target.value)}
                                    >
                                        {statusWithNames.map((x, index) => (
                                            <option key={index} value={x}>
                                                {x}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="d-flex justify-content-center gap-3 mt-4">
                                <Button variant="danger" onClick={() => setIsOpen(false)}>
                                    Close
                                </Button>
                                <Button type="submit" variant="primary">
                                    Save changes
                                </Button>
                            </div>
                        </form>
                    </Modal.Body>
                </Modal>
                <div className="shadow-lg p-3 bg-white mt-5">
                    <div className="d-flex justify-content-end mb-2">
                        {"Notification" in window && Notification.permission !== "granted" && (
                            <button
                                type="button"
                                className="btn btn-outline-primary btn-sm"
                                onClick={() => Notification.requestPermission()}
                            >
                                Enable Desktop Alerts
                            </button>
                        )}
                    </div>
                    <div className="d-flex justify-content-center">
                        <img src="https://starspecialgases.com/wp-content/uploads/2026/09/Star-Gases-Logo.png" className="logo"></img>
                    </div>
                    <div className="d-flex justify-content-md-end justify-content-center gap-3">
                        <form className="d-flex align-items-center flex-column flex-md-row gap-3 mt-3">
                            <label className="control-label text-nowrap" >
                                Start Date
                            </label>
                            <input type="date" className="form-control" onChange={dateChange} name="startDate" value={startDate} max={maxDate}></input>
                            <label className="control-label text-nowrap" >
                                Today's Date
                            </label>
                            <input type="text" className="form-control" disabled placeholder={`${date}`}></input>
                            <button className="btn btn-primary" onClick={orderChangeByDate}>Search</button>
                        </form>
                    </div>
                    <div className="table-responsive"  style={{ width: "100%", maxWidth: "100%", overflowX: "auto" }}>
                        <table className="table mt-5 table-borderless overflow-x-visible">
                            <thead>
                                <tr>
                                    {totalHeaders.map((columnName, index) => (
                                        <th key={index}>{columnName}</th>
                                    ))}
                                </tr>
                                <tr>
                                    {totalHeaders.map((columnName, index) => (
                                        <td key={index}>
                                            {columnName !== "gas" && columnName !== "from_date" && columnName !== "status" ? (
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    placeholder={`Search ${columnName}`}
                                                    name={columnName}
                                                    onKeyDown={inputChange}
                                                />
                                            ) : columnName === "gas" ? <select className="form-select" onChange={dropdownChange}>
                                                <option value="">All Gases</option>
                                                {gases?.gasList?.map((gas, idx) => (
                                                    <option key={idx} value={gas.name}>
                                                        {gas.name}
                                                    </option>
                                                ))}
                                            </select> : columnName === "status" ? <select className="form-select" onChange={dropdownStatusChange}>
                                                <option value="">All Status</option>
                                                {statusWithNames?.map((status, idx) => (
                                                    <option key={idx} value={status}>
                                                        {status}
                                                    </option>
                                                ))}
                                            </select> : ""}
                                        </td>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {visibleOrders.length > 0 ? visibleOrders.map((order, index) => (
                                    <tr key={`${currentPage}-${index}`}>
                                        <td className="text-nowrap">{order.name}</td>
                                        <td>{order.gst}</td>
                                        <td>{order.address}</td>
                                        <td className="text-nowrap">
                                            {new Date(order.from_date).toLocaleString("en-In")}
                                        </td>
                                        <td className="text-nowrap">{order.xInside?.gas}</td>
                                        <td>{order.xInside?.status === "pending" ? <span className="badge bg-primary">{order.xInside?.status}</span> : <span className="badge bg-success">{order.xInside?.status}</span>}</td>
                                        <td>{order.xInside?.poNumber}</td>
                                        <td>{order.xInside?.quantity}</td>
                                        <td>
                                            <button className="btn btn-primary rounded-3" onClick={() => { modalOpen(order) }}>Edit</button>
                                        </td>
                                    </tr>
                                )) : <tr>
                                    <td className="text-center mt-3" colSpan={totalHeaders.length + 1}>
                                        No Orders Found
                                    </td></tr>}
                            </tbody>
                        </table>
                    </div>
                    <div className="d-flex justify-content-md-end flex-md-row flex-column mt-3 align-items-center gap-3 me-3 pb-3">
                        <span className="fw-semibold">
                            Page {safeCurrentPage} of {totalPages}
                        </span>
                        <div className="col-auto">
                            <select
                                className="form-select"
                                value={pageNum}
                                onChange={onChange}
                            >
                                {pages.map((page, index) => (
                                    <option key={index} value={page}>
                                        {page}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <button className="btn btn-primary rounded-3"
                            disabled={currentPage === 1}
                            onClick={firstClick}>First</button>
                        <button className="btn btn-warning rounded-3"
                            onClick={prevClick}
                            disabled={currentPage === 1}
                        >Prev</button>
                        <button
                            className="btn btn-danger rounded-3"
                            onClick={nextClick}
                            disabled={currentPage >= totalPages}
                        >
                            Next
                        </button>
                        <button className="btn btn-success rounded-3" disabled={currentPage === totalPages} onClick={lastClick}>Last</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Orders;
