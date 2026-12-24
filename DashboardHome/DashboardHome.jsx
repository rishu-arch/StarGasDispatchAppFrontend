import { useSelector } from "react-redux";
const DashboardHome = ()=>
{
    const orders = useSelector((state) => state.DispatchGetOrders);
    const pending = orders.order.filter((x)=>x.xInside.status==="pending").length
    const completed = orders.order.filter((x)=>x.xInside.status==="completed").length
    const TotalOrders = pending + completed; 
    return(
    <div className="container-fluid">
        <div className="container">
            <div className="d-flex gap-3 mt-3">
                <div className="shadow-lg bg-primary p-3 text-white col-lg-4">
                    <h3 className="text-center">Pending</h3>
                    <h4 className="text-center">{pending}</h4>
                </div>
                <div className="shadow-lg bg-success p-3 text-white col-lg-4">
                    <h3 className="text-center">Completed</h3>
                    <h4 className="text-center">{completed}</h4>
                </div>
                <div className="shadow-lg bg-white p-3 text-dark col-lg-4">
                    <h3 className="text-center">TotalOrders</h3>
                    <h4 className="text-center">{TotalOrders}</h4>
                </div>
            </div>
        </div>
    </div>
    )
}
export default DashboardHome;