import { getCurrentUser } from '@/lib/auth';
import { roster, getActivity } from '@/lib/repo';

/** 导出报名名单 CSV（Excel 可直接打开，带 BOM 头避免中文乱码）。 */
export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const user = getCurrentUser();
  if (!user) return new Response('未登录', { status: 401 });

  const activity = getActivity(params.id);
  if (!activity) return new Response('活动不存在', { status: 404 });
  if (user.role === 'organizer' && activity.organizerId !== user.id)
    return new Response('无权导出该活动名单', { status: 403 });
  if (user.role === 'student' || user.role === 'checker')
    return new Response('无权导出名单', { status: 403 });

  const rows = roster(activity.id);
  const header = ['序号', '姓名', '学号', '班级', '报名状态', '票号', '核销码', '票据状态'];
  const body = rows.map((row, index) =>
    [
      index + 1,
      row.userName,
      row.username,
      row.dept,
      row.registration.status === 'waitlist' ? '候补' : '已确认',
      row.ticketNo,
      row.code,
      row.ticketStatus
    ].join(',')
  );

  const csv = `\uFEFF${header.join(',')}\n${body.join('\n')}`;
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="roster-${activity.id}.csv"`
    }
  });
}
