import type { Model } from 'mongoose';
import { ApiError } from '../utils/ApiError.js';
export class CrudService {
  private populate: string[];
  constructor(private model: Model<any>) {
    this.populate = ['course', 'courseId', 'subjectId', 'facultyId', 'studentId', 'examId'].filter(
      path => Boolean((model.schema.path(path) as any)?.options?.ref),
    );
  }
  async list(query: any) {
    const page = Math.max(Number(query.page) || 1, 1),
      limit = Math.min(Math.max(Number(query.limit) || 10, 1), 100),
      filter: any = {};
    for (const key of [
      'status',
      'semester',
      'academicYear',
      'courseId',
      'subjectId',
      'studentId',
      'examId',
      'department',
      'day',
    ])
      if (query[key]) filter[key] = query[key];
    if (query.search) {
      const rx = new RegExp(String(query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      const searchable = [
        'firstName',
        'lastName',
        'name',
        'email',
        'studentId',
        'employeeId',
        'courseCode',
        'subjectCode',
        'title',
      ].filter(key => Boolean(this.model.schema.path(key)));
      if (searchable.length) filter.$or = searchable.map(k => ({ [k]: rx }));
    }
    const sort = query.sort
      ? { [String(query.sort).replace('-', '')]: String(query.sort).startsWith('-') ? -1 : 1 }
      : { createdAt: -1 };
    let find = this.model.find(filter);
    if (this.populate.length) find = find.populate(this.populate.join(' '));
    const [data, total] = await Promise.all([
      find
        .sort(sort as any)
        .skip((page - 1) * limit)
        .limit(limit),
      this.model.countDocuments(filter),
    ]);
    return { data, page, limit, total, totalPages: Math.ceil(total / limit) };
  }
  async get(id: string) {
    let find = this.model.findById(id);
    if (this.populate.length) find = find.populate(this.populate.join(' '));
    const doc = await find;
    if (!doc) throw new ApiError(404, `${this.model.modelName} not found`);
    return doc;
  }
  async create(body: any) {
    return this.model.create(body);
  }
  async update(id: string, body: any) {
    const doc = await this.model.findByIdAndUpdate(id, body, { new: true, runValidators: true });
    if (!doc) throw new ApiError(404, `${this.model.modelName} not found`);
    return doc;
  }
  async remove(id: string) {
    const doc = await this.model.findByIdAndDelete(id);
    if (!doc) throw new ApiError(404, `${this.model.modelName} not found`);
    return doc;
  }
}
