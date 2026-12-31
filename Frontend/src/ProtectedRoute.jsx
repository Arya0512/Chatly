import { Navigate } from "react-router-dom";
import { useContext } from "react";
import { MyContext } from "./MyContext.jsx";

function ProtectedRoute({ children }) {

    const { authToken } = useContext(MyContext);

    if (!authToken) {
        return <Navigate to="/register" replace />;
    }

    return children;
}

export default ProtectedRoute;