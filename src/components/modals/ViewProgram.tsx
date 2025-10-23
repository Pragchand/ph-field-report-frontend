import React from "react";
import { Dialog, DialogTitle, DialogContent, List, ListItem, ListItemText, Button, DialogActions } from "@mui/material";

interface ViewProgramModalProps {
  open: boolean;
  onClose: () => void;
  programs: { id: number; name: string }[];
}

const ViewProgramModal: React.FC<ViewProgramModalProps> = ({ open, onClose, programs }) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Active Programs</DialogTitle>
      <DialogContent>
        <List>
          {programs.length > 0 ? (
            programs.map((prog) => (
              <ListItem key={prog.id}>
                <ListItemText primary={prog.name} />
              </ListItem>
            ))
          ) : (
            <ListItem>
              <ListItemText primary="No active programs." />
            </ListItem>
          )}
        </List>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
};

export default ViewProgramModal;
