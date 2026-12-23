import StudentList from "../../components/StudentList";

export default function Student({ refreshKey = 0 }) {
	return <StudentList refreshKey={refreshKey} />;
}
