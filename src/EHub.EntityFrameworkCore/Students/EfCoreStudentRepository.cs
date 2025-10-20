using EHub.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading.Tasks;
using Volo.Abp.Domain.Repositories.EntityFrameworkCore;
using Volo.Abp.EntityFrameworkCore;

namespace EHub.Students;

public class EfCoreStudentRepository : EfCoreRepository<EHubDbContext, Student, Guid>, IStudentRepository
{
    public EfCoreStudentRepository(IDbContextProvider<EHubDbContext> dbContextProvider) : base(dbContextProvider)
    {
    }

    public async Task<Student?> FindByAdmissionNoAsync(string admissionNo)
    {
        var dbSet = await GetDbSetAsync();
        return await dbSet.FirstOrDefaultAsync(x => x.AdmissionNo == admissionNo);
    }

    public async Task<Student?> FindByEmailAsync(string email)
    {
        var dbSet = await GetDbSetAsync();
        return await dbSet.FirstOrDefaultAsync(x => x.Email == email);
    }

    public async Task<long> GetCountAsync(string? filter, string? admissionNo, string? firstName, string? lastName, DateTime? dob, Gender? gender, Status? status)
    {
        var data = await GetFiltersAsync(filter, admissionNo, firstName, lastName, dob, gender, status);
        return await data.LongCountAsync();
    }

    public async Task<List<Student>> GetListAsync(int skipCount, int maxResultCount, string sorting, string? filter, string? admissionNo, string? firstName, string? lastName, DateTime? dob, Gender? gender, Status? status)
    {
        var data = await GetFiltersAsync(filter, admissionNo, firstName, lastName, dob, gender, status);
        return await data.OrderBy(sorting).PageBy(skipCount, maxResultCount).ToListAsync();
    }

    public async Task<IQueryable<Student>> GetFiltersAsync(string? filter, string? admissionNo, string? firstName, string? lastName, DateTime? DOB, Gender? gender, Status? status)
    {
        var queryable = await GetQueryableAsync();

        var query = queryable.AsQueryable()
            .WhereIf(!string.IsNullOrWhiteSpace(filter), x => x.FirstName.ToLower().Contains(filter!.ToLower())
                                                    || x.LastName.ToLower().Contains(filter!.ToLower())
                                                    || x.AdmissionNo.ToLower().Contains(filter!.ToLower()))
            .WhereIf(!string.IsNullOrWhiteSpace(firstName), x => x.FirstName.ToLower().Contains(firstName!.ToLower()))
            .WhereIf(!string.IsNullOrWhiteSpace(lastName), x => x.LastName.ToLower().Contains(lastName!.ToLower()))
            .WhereIf(!string.IsNullOrWhiteSpace(admissionNo), x => x.AdmissionNo.ToLower().Contains(admissionNo!.ToLower()))
            .WhereIf(status.HasValue, x => x.Status == status)
            .WhereIf(gender.HasValue, x => x.Gender == gender);
        return query;
    }
}
