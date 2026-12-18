import React from 'react';
import MultiSelectCheckExpandable from '../../DialogField/MultiSelectCheckExpandable';
import {
  TreatmentApproaches,
  Features,
  Conditions,
  Costs,
  ClinicalFoundations,
  Privacies,
  Functionalities,
  DeveloperTypes,
  Engagements,
  VisibleUses,
  Countries,
  withReplacement,
  Platforms,
  Inputs,
  Outputs
} from '../../../../database/models/Application';
import { Divider, Grid } from '@mui/material';
import { useTableFilterValue } from '../../GenericTable/store';
import { categories } from '../../../../constants';
import { useFullScreen } from '../../../../hooks';
import { isEmpty, sortAscending, sortAscendingLabel } from '../../../../helpers';
import { useSelector } from 'react-redux';
import InterestedAddApp from '../../../pages/Community/InterestedAddApp';
import useFilterOptionCount from './useFilterOptionCounts';
import { tx } from '../../../../i18n';
import { visiblePlatforms } from '../../../../native/platform';

export const title = tx('Apply Filters'); // also the dialog-state id: tx keeps it English

const getFilters = version =>
  [
    {
      id: 'Platforms',
      label: tx('Platforms'),
      items: visiblePlatforms(Platforms).map(label => ({ value: label, label }))
    },
    {
      id: 'Cost',
      label: tx('Cost'),
      items: Costs.map(label => ({ value: label, label })).filter(({ value }) =>
        version === 'full' ? true : ['Free to Download', 'Totally Free', 'Subscription'].includes(value)
      )
    },
    version === 'full' && {
      id: 'DeveloperTypes',
      label: tx('Developer Types'),
      items: DeveloperTypes.map(label => ({ value: label, label }))
    },
    {
      id: 'Conditions',
      label: tx('Supported Conditions'),
      items: Conditions.map(label => ({ value: label, label })).filter(({ value }) =>
        version === 'full'
          ? true
          : ['ADD/ADHD', 'Sleep', 'Perinatal Depression', 'Stress & Anxiety', 'Schizophrenia', 'Bipolar Disorder', 'PTSD', 'OCD', 'Substance Use'].includes(
              value
            )
      )
    },
    version === 'full' && {
      id: 'Functionalities',
      label: tx('Functionalities'),
      items: Functionalities.map(label => ({ value: label, label }))
    },
    version === 'full' && {
      id: 'Uses',
      label: tx('Uses'),
      items: VisibleUses.map(label => ({ value: label, label: withReplacement(label) }))
    },
    {
      id: 'Countries',
      label: tx('Country Availability'),
      items: Countries.map(label => ({ value: label, label }))
    },
    {
      id: 'TreatmentApproaches',
      label: tx('Treatment Approaches'),
      items: TreatmentApproaches.map(label => ({ value: label, label: withReplacement(label) }))
    },
    {
      id: 'Features',
      label: tx('Features'),
      items: Features.map(label => ({ value: label, label: withReplacement(label) })).filter(({ value }) =>
        version === 'full'
          ? true
          : ['Journaling', 'Mindfulness', 'Track Mood', 'Track Symptoms', 'Track Medication', 'Track Sleep', 'CBT', 'DBT'].includes(value)
      )
    },
    version === 'full' && {
      id: 'Engagements',
      label: tx('Engagements'),
      items: Engagements.map(label => ({ value: label, label }))
    },
    version === 'full' && {
      id: 'ClinicalFoundations',
      label: tx('Evidence & Clinical Foundations'),
      items: ClinicalFoundations.filter(label => label !== 'Can Cause Harm').map(label => ({ value: label, label: withReplacement(label) })) // Exclude Can Cause Harm per request
    },
    version === 'full' && {
      id: 'Inputs',
      label: tx('Inputs'),
      items: Inputs.map(label => ({ value: label, label }))
    },
    version === 'full' && {
      id: 'Outputs',
      label: tx('Outputs'),
      items: Outputs.map(label => ({ value: label, label }))
    },
    {
      id: 'Privacy',
      label: tx('Privacy'),
      items: Privacies.map(label => ({ value: label, label: withReplacement(label) })).filter(({ value }) =>
        version === 'full' ? true : ['Can Opt Out of Data Collection', 'Can Delete Data', 'Data Stored on Device'].includes(value)
      )
    }
  ]
    .filter(v => !isEmpty(v))
    .map(i => ({ ...i, color: categories[i.id]?.color, items: i.items?.sort(sortAscendingLabel) }))
    .sort((a, b) => sortAscending(!isEmpty(a.label) ? a.label : a.id, !isEmpty(b.label) ? b.label : b.id));

const ConnectedMultiSelect = ({ id, label, color, items, getCount }) => {
  const [value, setValue] = useTableFilterValue('Applications', id);
  // Result count shown next to each option: how many apps remain after
  // toggling it, given all other active filters.
  const counts = React.useMemo(() => {
    const c: Record<string, number> = {};
    items.forEach(({ value: v }) => {
      c[v] = getCount(id, v);
    });
    return c;
  }, [items, getCount, id]);
  return <MultiSelectCheckExpandable value={value} label={label ?? id} color={color} items={items} onChange={setValue} counts={counts} studyId={id} />;
};

export default function FilterContentLeftDrawer() {
  const fullScreen = useFullScreen();
  const version = useSelector((s: any) => s.layout.version);
  const getCount = useFilterOptionCount();
  return (
    <Grid container>
      {getFilters(version)
        .filter(f => (f.id === 'Platforms' ? fullScreen : true))
        .map(({ id, label, color, items }) => (
          <Grid item key={id} xs={12}>
            <ConnectedMultiSelect id={id} label={label} color={color} items={items} getCount={getCount} />
          </Grid>
        ))}
      <Grid item xs={12}>
        <Divider sx={{ my: 1 }} />
      </Grid>
      <Grid item xs={12}>
        <InterestedAddApp />
      </Grid>
    </Grid>
  );
}
