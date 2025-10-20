import { Routes } from '@angular/router';

export const routes: Routes = [
	{
		path: 'instagram/new',
		loadComponent: () =>
			import('./instagram-post/instagram-post.component').then(
				(m) => m.InstagramPostComponent,
			),
	},
	// optional: redirect empty path to the create form for convenience
	{ path: '', redirectTo: '/instagram/new', pathMatch: 'full' },
];
