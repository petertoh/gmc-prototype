<template>
  <div v-if="project" class="project">
    <ViewTitle component="div">Project</ViewTitle>
    <ViewPageTitle type="project">{{ project?.title }}</ViewPageTitle>

    <div class="project__details">
      <div class="project__detail t-heading">
        <span>Year: </span>
        <span class="project__detail-value"
          ><BaseDate :date="project?.dates || undefined"
        /></span>
      </div>
      <div v-if="project.workForm?.length" class="project__detail t-heading">
        <span>Type: </span>
        <span class="project__detail-value">
          <span
            v-for="(form, index) in project.workForm"
            :key="form._key || form._id"
            >{{ form.name
            }}<template v-if="index !== project.workForm.length - 1"
              >,
            </template></span
          >
        </span>
      </div>
    </div>

    <ViewBody>
      <BaseBlocks :blocks="project.description" />
    </ViewBody>

    <ViewSection class="project__works-section">
      <ViewTitle>Works</ViewTitle>

      <div v-if="project.works?.length" class="project__works">
        <CardWork
          v-for="work in project.works"
          :key="work._key || work._id"
          :work="work"
        />
      </div>
    </ViewSection>
  </div>
</template>

<script lang="ts" setup>
const props = defineProps<{
  project: ProjectQueryResult | null
}>()
</script>

<style scoped>
.project__details {
  margin-bottom: 2em;
}
.project__detail {
  padding-left: var(--width-gutter);
  margin: 0;
}
.project__detail-value {
  opacity: 0.4;
}
.project__works-section {
  margin-top: 2em;
}
.project__works {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-view-item);
  padding-bottom: var(--spacing-view-item);
}
</style>
