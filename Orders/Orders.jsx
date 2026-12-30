import { useEffect, useState, useRef } from "react";
import { getOrders } from "../Store/dispatchOrdersSlice.js";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getGases } from "../Store/gasSlice.js";
import { useMemo } from "react";
import { Modal, Button } from 'react-bootstrap'
import { getOrderById, changeStatus, getOrdersByCount } from "../Store/dispatchOrdersSlice.js";
import { toast } from "react-toastify";
import Fuse from "fuse.js"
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
    const [phone_number, setPhone_Number] = useState("");
    const [name, setName] = useState("");
    const allOrders = orders?.order || [];
    const [gasDropdownValue, setGasDropdownValue] = useState(null);
    const [id, setId] = useState(0);
    const [statusDropdownValue, setStatusDropdownValue] = useState(null)
    const [status, setStatus] = useState(null);
    const [itemIndex, setItemIndex] = useState(null)
    // 1. Format today's date safely (avoiding Temporal Dead Zone error)
    const maxDate = new Date().toLocaleDateString("en-CA"); // Returns "YYYY-MM-DD" in local time
    const date = new Date().toLocaleDateString("en-IN");
    const CITY_ALIASES = {
        // Gurugram variants (14 spellings in CSV)
        ggn: "gurugram",
        gurgaon: "gurugram",
        gurgoan: "gurugram",
        gudgaon: "gurugram",
        gurugram: "gurugram",
        gurugaon: "gurugram",
        gurguram: "gurugram",
        gurgram: "gurugram",
        gugaon: "gurugram",
        grugaon: "gurugram",
        gurgan: "gurugram",
        grgaon: "gurugram",
        gegaon: "gurugram",
        gurigram: "gurugram",
        // Manesar variants
        manesar: "manesar",
        maneser: "manesar",
        meanesar: "manesar",
        manesaer: "manesar",
        imt: "manesar",
        // Faridabad variants
        fbd: "faridabad",
        faridabad: "faridabad",
        fridabad: "faridabad",
        faaridabad: "faridabad",
        faridabaad: "faridabad",
        ballabgarh: "faridabad",
        ballabhgarh: "faridabad",
        // Sonipat variants
        sonipat: "sonipat",
        sonepat: "sonipat",
        sonippat: "sonipat",
        kundli: "sonipat",
        kundali: "sonipat",
        // Other state/city typos in CSV
        gujrat: "gujarat",
        gujarat: "gujarat",
        dellhi: "delhi",
        delhi: "delhi",
        jajjar: "jhajjar",
        jhahhar: "jhajjar",
        jhajjar: "jhajjar",
        ghziabad: "ghaziabad",
        ghaziabad: "ghaziabad",
        khushkera: "khushkhera",
        khushkhera: "khushkhera",
    };
    const normalizeAddress = (text = "") =>
        String(text || "")
            .toLowerCase()
            .replace(/(\d+)([a-z]+)/g, "$1 $2") // splits "25faridabad" -> "25 faridabad"
            .replace(/[^a-z0-9\s]/g, " ")        // strips commas, newlines, "=", hyphens
            .split(/\s+/)
            .map((word) => CITY_ALIASES[word] || word)
            .join(" ")
            .trim();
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
    const normalizedOrders = useMemo(() => {
        return filteredOrders.map((order, idx) => ({
            ...order,
            _rowKey: `${order.id ?? "row"}-${order.itemIndex ?? idx}`,
            _normAddress: normalizeAddress(order.address),
            _normName: String(order.name || "").toLowerCase(),
        }));
    }, [filteredOrders]);
    const addressFuse = useMemo(() => {
        return new Fuse(normalizedOrders, {
            keys: ["_normAddress"],
            threshold: 0.3,
            ignoreLocation: true,
        });
    }, [normalizedOrders]);

    const nameFuse = useMemo(() => {
        return new Fuse(normalizedOrders, {
            keys: ["_normName"],
            threshold: 0.3,
            ignoreLocation: true,
        });
    }, [normalizedOrders]);
    // 4. Pagination calculations
    const ordersByInput = useMemo(() => {
        const activeEntries = Object.entries(inputState).filter(([, val]) => val?.trim());
        if (activeEntries.length === 0) return normalizedOrders;

        const fuzzyMatchesByKey = {};
        activeEntries.forEach(([key, value]) => {
            const rawQuery = value.trim();
            if (key === "address") {
                const normQuery = normalizeAddress(rawQuery);
                fuzzyMatchesByKey.address = new Set(
                    addressFuse.search(normQuery).map((res) => res.item._rowKey)
                );
            } else if (key === "name") {
                fuzzyMatchesByKey.name = new Set(
                    nameFuse.search(rawQuery.toLowerCase()).map((res) => res.item._rowKey)
                );
            }
        });

        return normalizedOrders.filter((x) =>
            activeEntries.every(([key, value]) => {
                const rawQuery = value.trim();

                if (key === "address") {
                    const normQuery = normalizeAddress(rawQuery);
                    return (
                        x._normAddress.includes(normQuery) ||
                        fuzzyMatchesByKey.address.has(x._rowKey)
                    );
                }

                if (key === "name") {
                    const lowerQuery = rawQuery.toLowerCase();
                    return (
                        x._normName.includes(lowerQuery) ||
                        fuzzyMatchesByKey.name.has(x._rowKey)
                    );
                }

                const orderval = x[key] ?? x.xInside?.[key];
                return String(orderval ?? "").toLowerCase().includes(rawQuery.toLowerCase());
            })
        );
    }, [inputState, normalizedOrders, addressFuse, nameFuse]);

    const ordersByDropdown = useMemo(() => {
        if (!gasDropdownValue && !statusDropdownValue) return ordersByInput
        return ordersByInput.filter((x) => {
            const matchedGas = gasDropdownValue ? x.xInside.gas === gasDropdownValue : [];
            const matchedStatus = statusDropdownValue ? x.xInside.status === statusDropdownValue : [];
            return matchedGas && matchedStatus
        })
    }, [gasDropdownValue, filteredOrders, ordersByInput, statusDropdownValue])
    const activeOrders = statusDropdownValue === "completed" ? ordersByDropdown :
    ordersByDropdown.filter((x) => x.xInside?.status !== "completed")
    const totalOrdersCount = activeOrders.length;
    const totalPages = pageNum === "All" ? 1 : Math.max(1, Math.ceil(totalOrdersCount / pageNum));
    const safeCurrentPage = Math.min(currentPage, totalPages);

    const startIndex = pageNum === "All" ? 0 : (safeCurrentPage - 1) * pageNum;
    const lastIndex = pageNum === "All" ? totalOrdersCount : startIndex + pageNum;
    const visibleOrders = pageNum === "All"
        ? activeOrders
        : activeOrders.slice(startIndex, lastIndex);

    // 5. Table headers & constants
    const excludeKeys = ["orders", "id", "client_id", "xInside", "itemIndex", "statusOfOrder", "phone_number"];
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
            toast.info(`New Order From ${newOrder?.name || "Customer"}`, {
                autoClose: false,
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
        setPhone_Number(order.phone_number)
        setName(order.name)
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
                    if (status === "completed") {
                        navigate("/Dashboard/Send", { state: { phone_number: phone_number, name: name } })
                        const index = visibleOrders.findIndex((x => x.id === id))
                    }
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
                    <div className="table-responsive" style={{ width: "100%", maxWidth: "100%", overflowX: "auto" }}>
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
