// Aggregated textbook-depth Chinese companion lessons across all four tracks.
import {probabilityLessons} from './lessons/probability.mjs'
import {statisticsLessons} from './lessons/statistics.mjs'
import {logicDecisionLessons} from './lessons/logic-decision.mjs'

export const lessons = {
  ...probabilityLessons,
  ...statisticsLessons,
  ...logicDecisionLessons
}
