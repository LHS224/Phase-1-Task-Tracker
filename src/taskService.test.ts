import { assert, describe, expect, it } from 'vitest'
import {completeTask, createTask, reopenTask, startTask} from './taskService.ts';

describe('createTask', () => {
   it('Creates a task with the provided title, description, and due date', () => {
      //Arrange
      const title = "Do Laundry";
      const description = "Put dirty clothes in washer";
      const dueAt = "2026-12-27";
      
      //Act
      const result = createTask(title, description, dueAt);
      
      //Assert
      expect(result).toMatchObject({
         title: 'Do Laundry',
         description: 'Put dirty clothes in washer',
         dueAt: '2026-12-27',
      });

      expect(result.id.length).toBeGreaterThan(0);
      expect(result.status).toBe('NotStarted');
      expect(Number.isNaN(Date.parse(result.createdAt))).toBe(false);
      expect( new Date(result.createdAt).toISOString()).toBe(result.createdAt);
      expect(result.isReopenedTask).toBe(false);
      
   });
});
describe('createTaskMissingTitle', () => {
   it('Throws an error to create a task when the title is missing', () => {
      //Arrange Act Assert
      expect(() => createTask('', 'Put dirty clothes in washer', '2026-12-27')).toThrow('Missing task title.');
   });
});
describe('createTaskMissingDescription', () => {
   it('Throws an error to create a task when the description is missing', () => {
      expect(() => createTask('Do Laundry', '', '2026-12-27')).toThrow('Missing task description.');
   });
});
describe('createTaskMissingDueDate', () => {
   it('Throws an error to create a task when the due date is missing', () => {
      expect(() => createTask('Do Laundry', 'Put dirty clothes in washer', '')).toThrow('Missing task due date.');
   });
});
describe('createTaskIncorrectDueDateFormat', () => {
   it('Throws an error to create a task when the due date format is incorrect', () => {
      expect(() => createTask('Do Laundry', 'Put dirty clothes in washer', '12-42D')).toThrow('Invalid due date format.');
   });
});

describe('startTask', () => {
   it('Start a task that has not been started', () => {
      //Arrange
      const title = "Do Laundry";
      const description = "Put dirty clothes in washer";
      const dueAt = "2026-12-27";

      //Act
      const createdTask = createTask(title, description, dueAt);
      const result = startTask(createdTask);

      //Assert
      expect(result.success).toBe(true)
      if (result.success) {
         expect(result.task).not.toBe(createdTask);
         expect(createdTask.status).toBe('NotStarted');
         expect(createdTask.startedAt).not.toBeDefined();
         expect(result.task.startedAt).toBeDefined();
         expect(Number.isNaN(Date.parse(result.task.startedAt!))).toBe(false);
         expect( new Date(result.task.startedAt!).toISOString()).toBe(result.task.startedAt);
         expect(result.task.status).toBe("InProgress");
      }
      expect(result.message).toBe("Started task successfully.");
      
   });
});

describe('startTaskAlreadyStarted', () => {
   it('Start a task that has already been started', () => {
      //Arrange
      const title = "Do Laundry";
      const description = "Put dirty clothes in washer";
      const dueAt = "2026-12-27";


      //Act
      const createdTask = createTask(title, description, dueAt);
      const resultOfStartTask = startTask(createdTask);

      expect(resultOfStartTask.success).toBe(true);
      if (resultOfStartTask.success) {
         const result = startTask(resultOfStartTask.task);

         //Assert
         expect(result.success).toBe(false)
         expect(result.message).toBe("Task already started.");
      }
   });
});

describe('startTaskAlreadyCompleted', () => {
   it('Start a task has already been completed', () => {
      //Arrange
      const title = "Do Laundry";
      const description = "Put dirty clothes in washer";
      const dueAt = "2026-12-27";


      //Act
      const createdTask = createTask(title, description, dueAt);
      const resultOfStartTask = startTask(createdTask);

      if (resultOfStartTask.success) {
         const resultOfCompleteTask = completeTask(resultOfStartTask.task);
         expect(resultOfCompleteTask.success).toBe(true);
         
         if (resultOfCompleteTask.success) {
            const result = startTask(resultOfCompleteTask.task);

            //Assert
            expect(result.success).toBe(false)
            expect(result.message).toBe("Task already completed.");
         }  
      }
   });
});

describe('startTaskWithInvalidStatus', () => {
   it('Start a task that results in an invalid status', () => {
      //Arrange
      const title = "Do Laundry";
      const description = "Put dirty clothes in washer";
      const dueAt = "2026-12-27";


      //Act
      const createdTask = createTask(title, description, dueAt);
      const resultOfStartTask = startTask(createdTask);

      expect(resultOfStartTask.success).toBe(true);
      
      if (resultOfStartTask.success) {
         // @ts-ignore
         resultOfStartTask.task.status = 'Cancelled';

         //Assert
         expect(() => startTask(resultOfStartTask.task)).toThrow('Fatal Error: Unexpected status:');
      }
   });
});

describe('completeTask', () => {
   it('Complete a task that has been started', () => {
      //Arrange
      const title = "Do Laundry";
      const description = "Put dirty clothes in washer";
      const dueAt = "2026-12-27";

      //Act
      const createdTask = createTask(title, description, dueAt);
      const resultOfStartTask = startTask(createdTask);
      
      expect(resultOfStartTask.success).toBe(true);
      if (resultOfStartTask.success) {
         const result = completeTask(resultOfStartTask.task);

         //Assert
         expect(result.success).toBe(true)
         if (result.success) {
            expect(result.task).not.toBe(createdTask);
            expect(resultOfStartTask.task.status).toBe('InProgress');
            expect(resultOfStartTask.task.completedAt).not.toBeDefined();
            expect(result.task.completedAt).toBeDefined();
            expect(Number.isNaN(Date.parse(result.task.completedAt!))).toBe(false);
            expect(new Date(result.task.completedAt!).toISOString()).toBe(result.task.completedAt!);
            expect(result.task.status).toBe("Completed");
         }
         expect(result.message).toBe("Completed task successfully.");
      }
   });
});

describe('completeTaskNotStarted', () => {
   it('Complete a task that has not been started.', () => {
      //Arrange
      const title = "Do Laundry";
      const description = "Put dirty clothes in washer";
      const dueAt = "2026-12-27";


      //Act
      const createdTask = createTask(title, description, dueAt);
      const result = completeTask(createdTask);

      //Assert
      expect(result.success).toBe(false)
      expect(result.message).toBe("Task hasn't ever been started.");
   });
});

describe('completeTaskAlreadyCompleted', () => {
   it('Complete a task has already been completed.', () => {
      //Arrange
      const title = "Do Laundry";
      const description = "Put dirty clothes in washer";
      const dueAt = "2026-12-27";


      //Act
      const createdTask = createTask(title, description, dueAt);
      const resultOfStartTask = startTask(createdTask);
      
      expect(resultOfStartTask.success).toBe(true);
      
      if (resultOfStartTask.success) {
         const resultOfCompleteTask = completeTask(resultOfStartTask.task);
         
         expect(resultOfCompleteTask.success).toBe(true);
         
         if (resultOfCompleteTask.success) {
            const result = completeTask(resultOfCompleteTask.task);

            //Assert
            expect(result.success).toBe(false)
            expect(result.message).toBe("Task already completed.");
         }
      }
   });
});

describe('completeTaskWithInvalidStatus', () => {
   it('Complete a task that results in an invalid status', () => {
      //Arrange
      const title = "Do Laundry";
      const description = "Put dirty clothes in washer";
      const dueAt = "2026-12-27";


      //Act
      const createdTask = createTask(title, description, dueAt);
      const resultOfStartTask = startTask(createdTask);

      expect(resultOfStartTask.success).toBe(true);

      if (resultOfStartTask.success) {
         // @ts-ignore
         resultOfStartTask.task.status = 'Cancelled';
         
         //Assert
         expect(() => completeTask(resultOfStartTask.task)).toThrow('Fatal Error: Unexpected status:');
      }
   });
});

describe('reopenTask', () => {
   it('Reopens a completed task', () => {
      const createdTask = createTask('Do Laundry', 'Put dirty clothes in washer', '2026-12-27');
      const startedResult = startTask(createdTask);
      expect(startedResult.success).toBe(true);

      if (startedResult.success) {
         const completedResult = completeTask(startedResult.task);
         expect(completedResult.success).toBe(true);

         if (completedResult.success) {
            const result = reopenTask(completedResult.task);

            expect(result.success).toBe(true);
            expect(result.message).toBe('Reopened task successfully.');
            if (result.success) {
               expect(result.task).not.toBe(completedResult.task);
               expect(result.task).toMatchObject({
                  id: completedResult.task.id,
                  title: completedResult.task.title,
                  description: completedResult.task.description,
                  createdAt: completedResult.task.createdAt,
                  startedAt: completedResult.task.startedAt,
                  dueAt: completedResult.task.dueAt,
                  status: 'InProgress',
                  isReopenedTask: true,
               });
               expect(result.task).not.toHaveProperty('completedAt');
               expect(completedResult.task.status).toBe('Completed');
               expect(completedResult.task.completedAt).toBeDefined();
               expect(completedResult.task.isReopenedTask).toBe(false);
            }
         }
      }
   });

   it('Preserves task history through two completion and reopening cycles', () => {
      const createdTask = createTask('Do Laundry', 'Put dirty clothes in washer', '2026-12-27');
      const started = startTask(createdTask);
      assert(started.success, started.message);
      const originalStartedAt = started.task.startedAt;
      expect(originalStartedAt).toBeDefined();

      const firstCompletion = completeTask(started.task);
      assert(firstCompletion.success, firstCompletion.message);
      expect(firstCompletion.task.status).toBe('Completed');
      expect(firstCompletion.task.startedAt).toBe(originalStartedAt);

      const firstReopen = reopenTask(firstCompletion.task);
      assert(firstReopen.success, firstReopen.message);
      expect(firstReopen.task.status).toBe('InProgress');
      expect(firstReopen.task.startedAt).toBe(originalStartedAt);
      expect(firstReopen.task.isReopenedTask).toBe(true);

      const secondCompletion = completeTask(firstReopen.task);
      assert(secondCompletion.success, secondCompletion.message);
      expect(secondCompletion.task.status).toBe('Completed');
      expect(secondCompletion.task.startedAt).toBe(originalStartedAt);
      expect(secondCompletion.task.isReopenedTask).toBe(true);
      expect(secondCompletion.task.completedAt).toBeDefined();

      const secondReopen = reopenTask(secondCompletion.task);
      assert(secondReopen.success, secondReopen.message);
      expect(secondReopen.task.status).toBe('InProgress');
      expect(secondReopen.task.startedAt).toBe(originalStartedAt);
      expect(secondReopen.task.isReopenedTask).toBe(true);
      expect(secondReopen.task).not.toHaveProperty('completedAt');
   });
});

describe('reopenTaskAlreadyStarted', () => {
   it('Does not reopen a task that is in progress', () => {
      const createdTask = createTask('Do Laundry', 'Put dirty clothes in washer', '2026-12-27');
      const startedResult = startTask(createdTask);
      expect(startedResult.success).toBe(true);

      if (startedResult.success) {
         const result = reopenTask(startedResult.task);
         expect(result.success).toBe(false);
         expect(result.message).toBe('Task already started.');
      }
   });
});

describe('reopenTaskNotStarted', () => {
   it('Does not reopen a task that has never been started', () => {
      const task = createTask('Do Laundry', 'Put dirty clothes in washer', '2026-12-27');
      const result = reopenTask(task);

      expect(result.success).toBe(false);
      expect(result.message).toBe("Task hasn't ever been started.");
   });
});

describe('reopenTaskWithInvalidStatus', () => {
   it('Throws for an unexpected task status', () => {
      const task = createTask('Do Laundry', 'Put dirty clothes in washer', '2026-12-27');
      // @ts-ignore
      task.status = 'Cancelled';

      expect(() => reopenTask(task)).toThrow('Fatal Error: Unexpected status: Cancelled');
   });
});
