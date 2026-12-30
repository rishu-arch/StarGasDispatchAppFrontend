import { createBrowserRouter, RouterProvider } from "react-router-dom";
import DispatchSignUp from "./DispatchSignUp/DispatchSignUp.jsx";
import { Provider } from "react-redux";
import store from "../Store/StoreInternal.js";
import { PersistGate } from "redux-persist/integration/react";
import { persistor } from "../Store/StoreInternal.js";
import { ToastContainer } from "react-toastify";
import DispatchLogin from "../dispatchLogin/dispatchLogin.jsx";
import Orders from "../Orders/Orders.jsx";
import Dashboard from "../Dashboard/Dashboard.jsx";
import DashboardHome from "../DashboardHome/DashboardHome.jsx";
import Send from "../Send/Send.jsx";
const router = createBrowserRouter([
  {
    path: "/",
    element: <DispatchLogin />
  },
  {
    path: "/DispatchSignUp",
    element: <DispatchSignUp />
  },
  {
    path: "/Orders",
    element: <Orders />,
  },
  {
    path: "/Dashboard",
    element: <Dashboard />,
    children: [
      {
        path: "Send",
        element: <Send />
      }
    ]
  },
  {
    path: "/Home",
    element: <DashboardHome />
  },
])
const App = () => {
  {
    return (
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          <ToastContainer position="top-right" autoClose={2800} />
          <RouterProvider router={router} />
        </PersistGate>
      </Provider>
    )
  }
}
export default App
