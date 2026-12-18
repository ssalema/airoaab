import { Box } from '@mui/material';
import { FormActionBar } from './FormActionBar';
import { UnsavedChangesDialog } from './UnsavedChangesDialog';

/** Sticky bar that saves every changed form of a useSaveBar page. Appears once something has changed. */
export function SaveBar({ bar }) {
  return (
    <>
      {(bar.dirty || bar.saving) && (
        // display: contents lets the bar stick to the page, not to this form.
        <Box
          component="form"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            bar.save();
          }}
          sx={{ display: 'contents' }}
        >
          <FormActionBar message={bar.saving ? 'Saving…' : 'You have unsaved changes.'} saving={bar.saving} disabled={!bar.dirty} onCancel={bar.cancel} />
        </Box>
      )}
      <UnsavedChangesDialog when={bar.dirty && !bar.saving} />
    </>
  );
}
