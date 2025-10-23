import React from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography } from "@mui/material";

interface ContactImamModalProps {
  open: boolean;
  onClose: () => void;
  imamName: string;
  phone: string;
}

const ContactImamModal: React.FC<ContactImamModalProps> = ({ open, onClose, imamName, phone }) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Contact Imam</DialogTitle>
      <DialogContent>
        <Typography variant="body1">Imam: <strong>{imamName}</strong></Typography>
        <Typography variant="body2">Phone: <strong>{phone}</strong></Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
        <Button
          variant="contained"
          href={`tel:${phone}`}
          sx={{ backgroundColor: "#0e8640" }}
        >
          Call Now
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ContactImamModal;
