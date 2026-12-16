import { Navigate } from "react-router";
import { useAuth } from "./AuthContext";
import { homePathFor} from "./roles";

function RequireRole({ role, children})
{
    const { session } = useAuth()

    if(session.role !== role)
    {
        return <Navigate to={homePathFor(session.role)} replace />
    }
    return children
}

export default RequireRole