import MuiGrid from '@mui/material/Grid';

/**
 * MUI v9 Grid compatibility wrapper.
 * Maps legacy `item` + `xs/sm/md` props to the new `size` API.
 */
export default function Grid({
  container,
  item,
  xs,
  sm,
  md,
  lg,
  xl,
  size,
  justifyContent,
  children,
  sx,
  ...props
}) {
  const resolvedSx = justifyContent ? { justifyContent, ...sx } : sx;

  if (container) {
    return (
      <MuiGrid container sx={resolvedSx} {...props}>
        {children}
      </MuiGrid>
    );
  }

  const resolvedSize =
    size ??
    (xs !== undefined || sm !== undefined || md !== undefined || lg !== undefined || xl !== undefined
      ? {
          ...(xs !== undefined && { xs }),
          ...(sm !== undefined && { sm }),
          ...(md !== undefined && { md }),
          ...(lg !== undefined && { lg }),
          ...(xl !== undefined && { xl }),
        }
      : true);

  return (
    <MuiGrid size={resolvedSize} sx={resolvedSx} {...props}>
      {children}
    </MuiGrid>
  );
}
