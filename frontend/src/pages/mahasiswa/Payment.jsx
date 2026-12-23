import StudentPayment from "../../components/StudentPayment";

export default function Payment({ account, onPaymentSuccess }) {
	return (
		<StudentPayment
			walletAddress={account}
			onPaymentSuccess={onPaymentSuccess}
		/>
	);
}
