import React, { useState } from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import InputLabel from "@mui/material/InputLabel";
import Typography from "@mui/material/Typography";
import axios from "axios";
import toast from "react-hot-toast";
import { AUTH_TOKEN_KEY } from "../constants/storageKeys";

interface FeedbackDialogProps {
	employee_assignment_id: number;
	open: boolean;
	onClose: () => void;
	onSubmitted?: () => void;
}

export default function FeedbackDialog({
	employee_assignment_id,
	open,
	onClose,
	onSubmitted,
}: FeedbackDialogProps) {
	const [startDate, setStartDate] = useState<string>("");
	const [endDate, setEndDate] = useState<string>("");
	const [attendeesEstimate, setAttendeesEstimate] = useState<number | "">("");
	const [amount, setAmount] = useState<number | "">("");
	const [notes, setNotes] = useState<string>("");
	const [files, setFiles] = useState<File[]>([]);
	const [loading, setLoading] = useState(false);

	const token = localStorage.getItem(AUTH_TOKEN_KEY);

	const handleFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (!e.target.files) return;
		setFiles(Array.from(e.target.files));
	};

	const resetForm = () => {
		setStartDate("");
		setEndDate("");
		setAttendeesEstimate("");
		setAmount("");
		setNotes("");
		setFiles([]);
	};

	const handleSubmit = async () => {
		if (!token) {
			localStorage.clear();
			window.location.href = "/";
			return;
		}

		setLoading(true);
		try {
			const formData = new FormData();
			if (startDate) formData.append("start_date", startDate);
			if (endDate) formData.append("end_date", endDate);
			if (attendeesEstimate !== "")
				formData.append(
					"attendees_estimate",
					String(attendeesEstimate)
				);
			if (amount !== "") formData.append("amount", String(amount));
			if (notes) formData.append("notes", notes);

			files.forEach((f) => {
				formData.append("files", f);
			});
			const url = `${
				import.meta.env.VITE_API_URL
			}/api/employee-feedbacks/${employee_assignment_id}`;
			await axios.post(url, formData, {
				headers: {
					Authorization: `Bearer ${token}`,
					"Content-Type": "multipart/form-data",
				},
			});

			toast.success("Feedback submitted.");
			if (onSubmitted) onSubmitted();
			resetForm();
			onClose();
		} catch (err: any) {
			console.error("Error submitting feedback", err);
			toast.error(
				err?.response?.data?.detail || "Failed to submit feedback."
			);
		} finally {
			setLoading(false);
		}
	};

	return (
		<Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
			<DialogTitle>Submit Event Feedback</DialogTitle>
			<DialogContent>
				<Stack spacing={2} mt={1}>
					<Box display="flex" gap={2}>
						<TextField
							label="Start"
							type="datetime-local"
							value={startDate}
							onChange={(e) => setStartDate(e.target.value)}
							slotProps={{
								inputLabel: {
									shrink: true
								}
							}}
							fullWidth
						/>
						<TextField
							label="End"
							type="datetime-local"
							value={endDate}
							onChange={(e) => setEndDate(e.target.value)}
							slotProps={{
								inputLabel: {
									shrink: true
								}
							}}
							fullWidth
						/>
					</Box>

					<Box display="flex" gap={2}>
						<TextField
							label="Attendees (estimate)"
							type="number"
							value={attendeesEstimate}
							onChange={(e) =>
								setAttendeesEstimate(
									e.target.value === ""
										? ""
										: parseInt(e.target.value)
								)
							}
							fullWidth
						/>
						<TextField
							label="Amount raised"
							type="number"
							value={amount}
							onChange={(e) =>
								setAmount(
									e.target.value === ""
										? ""
										: parseFloat(e.target.value)
								)
							}
							fullWidth
						/>
					</Box>

					<TextField
						label="Notes"
						multiline
						rows={4}
						value={notes}
						onChange={(e) => setNotes(e.target.value)}
						fullWidth
					/>

					<Box>
						<InputLabel>Attachments</InputLabel>
						<input
							type="file"
							multiple
							onChange={handleFilesChange}
						/>
						<Box mt={1}>
							{files.map((f, i) => (
								<Typography key={i} variant="body2">
									{f.name}
								</Typography>
							))}
						</Box>
					</Box>
				</Stack>
			</DialogContent>
			<DialogActions>
				<Button onClick={onClose} disabled={loading}>
					Cancel
				</Button>
				<Button
					onClick={handleSubmit}
					variant="contained"
					disabled={loading}
				>
					{loading ? "Submitting..." : "Submit Feedback"}
				</Button>
			</DialogActions>
		</Dialog>
	);
}
