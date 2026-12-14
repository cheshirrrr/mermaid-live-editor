<script lang="ts">
  import Card from '#lib/components/Card/Card.svelte';
  import { Button, buttonVariants } from '#lib/components/ui/button/index.js';
  import { Input } from '#lib/components/ui/input/index.js';
  import * as Popover from '#lib/components/ui/popover/index.js';
  import { TID } from '#lib/constants.js';
  import { getSampleDiagrams, prefetchDiagram, type SampleExample } from '#lib/util/mermaid.js';
  import { filterSampleDiagrams } from '#lib/util/presetFilter.js';
  import { updateCode } from '#lib/util/state.svelte.js';
  import { logEvent } from '#lib/util/stats.js';
  import { cn } from '#lib/utils.js';
  import ShapesIcon from '~icons/material-symbols/account-tree-outline-rounded';
  import CloseIcon from '~icons/material-symbols/close-rounded';
  import ChevronDownIcon from '~icons/material-symbols/keyboard-arrow-down-rounded';
  import SearchIcon from '~icons/material-symbols/search-rounded';

  const extras: Record<string, SampleExample[]> = {
    ZenUML: [
      {
        title: 'Order Service',
        isDefault: true,
        code: `zenuml
    title Order Service
    @Actor Client #FFEBE6
    @Boundary OrderController #0747A6
    @EC2 <<BFF>> OrderService #E3FCEF
    group BusinessService {
      @Lambda PurchaseService
      @AzureFunction InvoiceService
    }

    @Starter(Client)
    // \`POST /orders\`
    OrderController.post(payload) {
      OrderService.create(payload) {
        order = new Order(payload)
        if(order != null) {
          par {
            PurchaseService.createPO(order)
            InvoiceService.createInvoice(order)
          }
        }
      }
    }
    `
      }
    ]
  };

  const samples = { ...getSampleDiagrams(), ...extras };

  const loadSampleDiagram = (diagramType: string, example: SampleExample): void => {
    updateCode(example.code, { resetPanZoom: true });
    logEvent('loadSampleDiagram', { diagramType, exampleTitle: example.title });
  };

  const mainDiagrams = [
    'Flowchart',
    'Class',
    'Sequence',
    'Entity Relationship',
    'State',
    'Mindmap'
  ];

  const diagramOrder = [
    ...mainDiagrams,
    ...Object.keys(samples)
      .filter((key) => !mainDiagrams.includes(key))
      .sort()
  ];

  let searchQuery = $state('');
  const filteredSamples = $derived(filterSampleDiagrams(samples, diagramOrder, searchQuery));
</script>

<Card title="Sample Diagrams" isOpen isStackable icon={{ component: ShapesIcon }}>
  <div class="flex flex-col gap-2 p-2">
    <div class="relative flex items-center">
      <SearchIcon class="pointer-events-none absolute left-2 size-4 text-muted-foreground" />
      <Input
        type="search"
        bind:value={searchQuery}
        placeholder="Filter sample diagrams..."
        aria-label="Filter sample diagrams"
        data-testid={TID.presetSearchInput}
        class="h-8 pr-7 pl-7 text-xs" />
      {#if searchQuery}
        <Button
          size="icon"
          variant="ghost"
          aria-label="Clear filter"
          data-testid={TID.presetSearchClear}
          class="absolute right-0.5 size-7"
          onclick={() => (searchQuery = '')}>
          <CloseIcon class="size-3.5" />
        </Button>
      {/if}
    </div>
    <div class="flex h-fit max-h-52 flex-wrap gap-2 overflow-y-auto">
      {#if filteredSamples.length === 0}
        <p class="w-full py-2 text-center text-xs text-muted-foreground">
          No sample diagrams match "{searchQuery.trim()}".
        </p>
      {:else}
        {#each filteredSamples as { name: sample, examples } (sample)}
          <div class="flex min-w-20 flex-grow">
            <Button
              size="sm"
              class={cn('flex-grow normal-case', examples.length > 1 && 'rounded-r-none')}
              onpointerenter={() => void prefetchDiagram(examples[0].code)}
              onfocus={() => void prefetchDiagram(examples[0].code)}
              onclick={() => loadSampleDiagram(sample, examples[0])}>
              {sample}
            </Button>
            {#if examples.length > 1}
              <Popover.Root>
                <Popover.Trigger
                  aria-label="Choose a {sample} example"
                  class={cn(
                    buttonVariants({ size: 'sm' }),
                    'rounded-l-none border-l border-primary-foreground/30 px-0.5 [&_svg]:size-5'
                  )}>
                  <ChevronDownIcon />
                </Popover.Trigger>
                <Popover.Content align="start" class="flex w-fit flex-col gap-1 p-1">
                  {#each examples as example (example.title)}
                    <Popover.Close
                      class={cn(
                        buttonVariants({ variant: 'ghost', size: 'sm' }),
                        'justify-start normal-case'
                      )}
                      onclick={() => loadSampleDiagram(sample, example)}>
                      {example.title}
                    </Popover.Close>
                  {/each}
                </Popover.Content>
              </Popover.Root>
            {/if}
          </div>
        {/each}
      {/if}
    </div>
  </div>
</Card>
