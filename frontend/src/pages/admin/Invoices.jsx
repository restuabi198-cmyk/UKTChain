import InvoiceList from "../../components/InvoiceList";

export default function Invoices({ refreshKey = 0 }) {
	return <InvoiceList refreshKey={refreshKey} />;
}
